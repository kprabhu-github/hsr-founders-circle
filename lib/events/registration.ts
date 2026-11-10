// Registration rules for Circle events. Pure and safe to import in the browser: no database, so every decision about seats,
// waitlists, approvals, answers and exports is unit-tested. store.ts applies them under a lock.
import { z } from "zod";

export type RegistrationStatus = "pending" | "awaiting_payment" | "confirmed" | "waitlisted" | "declined" | "cancelled";
export type QuestionKind = "short" | "long" | "choice" | "checkbox";
export type LiveMode = "open" | "approval";

/** Statuses that hold a place in the event (a seat, the queue or the approval list). */
export const ACTIVE_STATUSES: readonly RegistrationStatus[] = ["pending", "awaiting_payment", "confirmed", "waitlisted"];
/** Statuses that take up a seat: a confirmed place, or one held while the guest pays. */
export const SEAT_STATUSES: readonly RegistrationStatus[] = ["confirmed", "awaiting_payment"];

export const STATUS_LABEL: Record<RegistrationStatus, string> = {
  pending: "Waiting for approval",
  awaiting_payment: "Waiting for payment",
  confirmed: "Confirmed",
  waitlisted: "On the waitlist",
  declined: "Not confirmed",
  cancelled: "Cancelled",
};

export const MAX_QUESTIONS = 5;
export const MAX_OPTIONS = 10;
export const ANSWER_MAX = 1000;
const SHORT_MAX = 200;

export interface Question {
  id: string;
  label: string;
  kind: QuestionKind;
  options: string[];
  required: boolean;
}

export type Answers = Record<string, string | boolean>;

// ---------- Seats ----------

/**
 * A new registration: approval events wait for an organizer; open events take a seat or queue.
 * On a paid event the seat is held while the guest pays. `taken` counts confirmed and held seats.
 */
export function initialStatus(mode: LiveMode, taken: number, capacity: number | null, paid = false): RegistrationStatus {
  if (mode === "approval") return "pending";
  if (!seatFree(taken, capacity)) return "waitlisted";
  return paid ? "awaiting_payment" : "confirmed";
}

/** An approved request (or someone moving up the waitlist) gets a seat if there is one: held for payment on a paid event. */
export function statusAfterApproval(taken: number, capacity: number | null, paid = false): RegistrationStatus {
  if (!seatFree(taken, capacity)) return "waitlisted";
  return paid ? "awaiting_payment" : "confirmed";
}

/** How long a seat is held for payment: short when registering, longer when a place was offered later. */
export const HOLD_MINUTES = { checkout: 15, offered: 24 * 60 } as const;

/** The hold ends after `minutes`, but never after the event starts. Both in UTC milliseconds. */
export function holdUntil(nowMs: number, startsAtMs: number, minutes: number): Date {
  return new Date(Math.min(nowMs + minutes * 60_000, startsAtMs));
}

/**
 * A guest who cancels a paid place gets a full refund when they cancel at least `cutoffHours`
 * before the start. No cutoff set means no refunds on guest cancellations.
 */
export function refundOnGuestCancel(cutoffHours: number | null, startsAtMs: number, nowMs: number): boolean {
  return cutoffHours !== null && nowMs <= startsAtMs - cutoffHours * 3_600_000;
}

export function seatFree(confirmed: number, capacity: number | null): boolean {
  return capacity === null || confirmed < capacity;
}

/** How many people at the front of the waitlist can move up. */
export function promotableCount(confirmed: number, capacity: number | null, waiting: number): number {
  if (capacity === null) return waiting;
  return Math.max(0, Math.min(waiting, capacity - confirmed));
}

export function seatsLeft(confirmed: number, capacity: number | null): number | null {
  return capacity === null ? null : Math.max(0, capacity - confirmed);
}

// ---------- Can this person register now? ----------

export interface RegistrationGate {
  mode: string;
  status: "draft" | "published" | "cancelled";
  visibility: "public" | "members";
  /** "YYYY-MM-DDTHH:mm" in IST, so it compares directly with istNowKey(). */
  startKey: string;
}

export type GateResult = { ok: true; mode: LiveMode } | { ok: false; reason: string };

export function registrationGate(event: RegistrationGate, member: { status: string } | null, nowKey: string): GateResult {
  if (event.status === "cancelled") return { ok: false, reason: "This event has been cancelled." };
  if (event.status !== "published") return { ok: false, reason: "This event isn't open yet." };
  if (event.mode !== "open" && event.mode !== "approval") return { ok: false, reason: "Registration isn't open for this event." };
  if (event.startKey <= nowKey) return { ok: false, reason: "Registration has closed: the event has started." };
  if (!member) return { ok: false, reason: "Sign in to register." };
  if (member.status === "suspended" || member.status === "deleted") return { ok: false, reason: "This account can't register for events." };
  if (event.visibility === "members" && member.status !== "active") return { ok: false, reason: "This event is for active members." };
  return { ok: true, mode: event.mode };
}

// ---------- Questions (organizer side) ----------

export const QuestionSchema = z
  .object({
    id: z.string().trim().max(36).default(""),
    label: z.string().trim().min(3, "Each question needs at least 3 characters.").max(SHORT_MAX),
    kind: z.enum(["short", "long", "choice", "checkbox"]),
    options: z.array(z.string().trim().max(100)).max(MAX_OPTIONS).default([]).transform((list) => [...new Set(list.filter(Boolean))]),
    required: z.boolean().default(false),
  })
  .superRefine((q, ctx) => {
    if (q.kind === "choice" && q.options.length < 2) ctx.addIssue({ code: "custom", path: ["options"], message: `"${q.label}" needs at least two choices.` });
  })
  .transform((q) => ({ ...q, options: q.kind === "choice" ? q.options : [] }));

export const QuestionsSchema = z
  .array(QuestionSchema)
  .max(MAX_QUESTIONS, `Up to ${MAX_QUESTIONS} questions.`)
  .superRefine((list, ctx) => {
    const ids = list.map((q) => q.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "Two questions share an id. Reload the page and try again." });
  });
export type QuestionInput = z.output<typeof QuestionSchema>;

// ---------- Answers (guest side) ----------

export type AnswerResult = { ok: true; data: Answers } | { ok: false; message: string; questionId: string };

/** Keeps only answers to this event's questions, trimmed and checked; the browser's copy is never trusted. */
export function validateAnswers(questions: readonly Question[], raw: unknown): AnswerResult {
  const given = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const out: Answers = {};
  for (const q of questions) {
    const value = given[q.id];
    if (q.kind === "checkbox") {
      const checked = value === true;
      if (q.required && !checked) return { ok: false, message: `Please confirm: ${q.label}`, questionId: q.id };
      out[q.id] = checked;
      continue;
    }
    const text = typeof value === "string" ? value.trim().slice(0, q.kind === "long" ? ANSWER_MAX : SHORT_MAX) : "";
    if (!text) {
      if (q.required) return { ok: false, message: `Please answer: ${q.label}`, questionId: q.id };
      continue;
    }
    if (q.kind === "choice" && !q.options.includes(text)) return { ok: false, message: `Choose one of the options for: ${q.label}`, questionId: q.id };
    out[q.id] = text;
  }
  return { ok: true, data: out };
}

// ---------- Tickets and exports ----------

export { TICKET_ALPHABET } from "./ticket-alphabet.ts";

/** One CSV cell. Formula-looking text is prefixed so spreadsheets don't run it. */
export function csvCell(value: string | number | boolean | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: readonly (readonly (string | number | boolean | null | undefined)[])[]): string {
  return `﻿${rows.map((r) => r.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export function formatAnswer(question: Question, answers: Answers): string {
  const value = answers[question.id];
  if (question.kind === "checkbox") return value === true ? "Yes" : "No";
  return typeof value === "string" ? value : "";
}
