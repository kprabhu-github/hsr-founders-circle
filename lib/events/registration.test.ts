import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEventInput, type EventFormValues } from "./input.ts";
import {
  csvCell, formatAnswer, initialStatus, promotableCount, QuestionsSchema, registrationGate, seatsLeft, statusAfterApproval, toCsv, validateAnswers,
  type Question,
} from "./registration.ts";

const GATE = { mode: "open", status: "published" as const, visibility: "public" as const, startKey: "2026-12-12T18:30" };
const NOW = "2026-12-01T10:00";
const active = { status: "active" };

test("open events confirm while seats last, then waitlist; approval events always wait", () => {
  assert.equal(initialStatus("open", 0, null), "confirmed");
  assert.equal(initialStatus("open", 19, 20), "confirmed");
  assert.equal(initialStatus("open", 20, 20), "waitlisted");
  assert.equal(initialStatus("approval", 0, 20), "pending");
  assert.equal(statusAfterApproval(19, 20), "confirmed");
  assert.equal(statusAfterApproval(20, 20), "waitlisted");
  assert.equal(seatsLeft(25, 20), 0);
  assert.equal(seatsLeft(3, null), null);
});

test("the waitlist moves up only as far as free seats allow", () => {
  assert.equal(promotableCount(20, 20, 5), 0);
  assert.equal(promotableCount(18, 20, 5), 2);
  assert.equal(promotableCount(18, 20, 1), 1);
  assert.equal(promotableCount(30, null, 4), 4, "removing the limit lets everyone in");
  assert.equal(promotableCount(25, 20, 3), 0, "never negative when already over");
});

test("registration is refused for drafts, cancelled, started, closed and members-only events", () => {
  assert.deepEqual(registrationGate(GATE, active, NOW), { ok: true, mode: "open" });
  assert.equal(registrationGate({ ...GATE, status: "draft" }, active, NOW).ok, false);
  assert.equal(registrationGate({ ...GATE, status: "cancelled" }, active, NOW).ok, false);
  assert.equal(registrationGate({ ...GATE, mode: "external" }, active, NOW).ok, false);
  assert.equal(registrationGate({ ...GATE, mode: "closed" }, active, NOW).ok, false);
  assert.equal(registrationGate(GATE, active, "2026-12-12T18:30").ok, false, "closes when the event starts");
  assert.equal(registrationGate(GATE, null, NOW).ok, false, "signed out");
  assert.equal(registrationGate(GATE, { status: "suspended" }, NOW).ok, false);
  assert.equal(registrationGate(GATE, { status: "application" }, NOW).ok, true, "anyone signed in may join a public event");
  assert.equal(registrationGate({ ...GATE, visibility: "members" }, { status: "application" }, NOW).ok, false);
  assert.equal(registrationGate({ ...GATE, visibility: "members" }, active, NOW).ok, true);
});

const QUESTIONS: Question[] = [
  { id: "q1", label: "What are you building?", kind: "short", options: [], required: true },
  { id: "q2", label: "Stage", kind: "choice", options: ["Idea", "Revenue"], required: false },
  { id: "q3", label: "I agree to the house rules", kind: "checkbox", options: [], required: true },
  { id: "q4", label: "Anything else?", kind: "long", options: [], required: false },
];

test("answers are checked against the event's own questions; extra keys are dropped", () => {
  const good = validateAnswers(QUESTIONS, { q1: "  Payroll for SMEs ", q2: "Revenue", q3: true, extra: "<script>", q4: "" });
  assert.deepEqual(good, { ok: true, data: { q1: "Payroll for SMEs", q2: "Revenue", q3: true } });
  assert.deepEqual(validateAnswers(QUESTIONS, { q3: true }), { ok: false, message: "Please answer: What are you building?", questionId: "q1" });
  assert.equal(validateAnswers(QUESTIONS, { q1: "x", q3: "true" }).ok, false, "a checkbox must be a real true");
  assert.equal(validateAnswers(QUESTIONS, { q1: "x", q2: "Series B", q3: true }).ok, false, "not one of the choices");
  assert.equal(validateAnswers(QUESTIONS, null).ok, false);
  const long = validateAnswers(QUESTIONS, { q1: "y".repeat(500), q3: true, q4: "z".repeat(5000) });
  assert.ok(long.ok && (long.data.q1 as string).length === 200 && (long.data.q4 as string).length === 1000);
  assert.equal(formatAnswer(QUESTIONS[2], { q3: true }), "Yes");
  assert.equal(formatAnswer(QUESTIONS[2], {}), "No");
});

test("organizer questions: at most five, choices need two options, choices dropped elsewhere", () => {
  const q = (over = {}) => ({ id: "", label: "Your role?", kind: "short", options: [], required: false, ...over });
  assert.equal(QuestionsSchema.safeParse(Array.from({ length: 6 }, () => q())).success, false);
  assert.equal(QuestionsSchema.safeParse([q({ kind: "choice", options: ["Only one", "Only one", ""] })]).success, false);
  const parsed = QuestionsSchema.parse([q({ kind: "short", options: ["stray"] })]);
  assert.deepEqual(parsed[0].options, []);
});

const FORM: EventFormValues = {
  chapterId: "c", title: "Breakfast", category: "breakfast", summary: "A small breakfast for founders.", description: "", date: "2026-12-12",
  start: "08:30", end: "", area: "HSR", venueName: "", venueAddress: "", mapsUrl: "", addressVisibility: "confirmed", capacity: "", registrationMode: "open",
  rsvpUrl: "", visibility: "public", hosts: [], questions: [{ id: "", label: "Your company?", kind: "short", options: [], required: true }],
};

test("questions survive switching registration off, so earlier answers stay readable", () => {
  const open = validateEventInput(FORM);
  assert.ok(open.ok && open.data.questions.length === 1);
  const link = validateEventInput({ ...FORM, registrationMode: "external", rsvpUrl: "https://lu.ma/x" });
  assert.ok(link.ok && link.data.questions.length === 1);
  const dup = validateEventInput({ ...FORM, questions: [{ ...FORM.questions![0], id: "q1" }, { ...FORM.questions![0], id: "q1" }] });
  assert.equal(dup.ok, false, "two questions can't share an id");
});

test("CSV cells are quoted, and formulas can't run in a spreadsheet", () => {
  assert.equal(csvCell('He said "hi", then left'), '"He said ""hi"", then left"');
  assert.equal(csvCell("=HYPERLINK(\"http://evil\")"), `"'=HYPERLINK(""http://evil"")"`);
  assert.equal(csvCell("+91 98765"), "'+91 98765");
  assert.equal(csvCell("@cmd"), "'@cmd");
  assert.equal(csvCell(null), "");
  const csv = toCsv([["Name", "Email"], ["Asha", "a@x.in"]]);
  assert.ok(csv.startsWith("﻿Name,Email\r\n") && csv.endsWith("a@x.in\r\n"));
});
