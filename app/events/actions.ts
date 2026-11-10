"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { STATUS_LABEL, type RegistrationStatus } from "@/lib/events/registration";
import { cancelRegistration, register } from "@/lib/events/registrations-store";
import { sendQueuedSoon } from "@/lib/email/send-soon";
import { setReminderPreference } from "@/lib/email/reminders";
import { confirmCheckout, startCheckout, type CheckoutData } from "@/lib/payments/store";

// Guests register and cancel here. Identity always comes from the session on the server;
// the event id and answers are the only things taken from the browser, and both are checked.

export type RegisterResult = { ok: true; status: RegistrationStatus; message: string } | { ok: false; message: string; signIn?: boolean; questionId?: string };

const MESSAGES: Record<RegistrationStatus, string> = {
  confirmed: "You're in. See you there.",
  waitlisted: "The event is full, so you're on the waitlist. If a place opens up you'll move up automatically.",
  pending: "Request sent. An organizer will confirm your place.",
  awaiting_payment: "Your place is held. Complete the payment to confirm it.",
  declined: STATUS_LABEL.declined,
  cancelled: STATUS_LABEL.cancelled,
};

async function signedInMember() {
  if (!isDatabaseConfigured()) return null;
  return getCurrentMember();
}

export async function registerAction(eventId: string, answers: unknown, updatesOptIn: unknown = false): Promise<RegisterResult> {
  const member = await signedInMember();
  if (!member) return { ok: false, message: "Sign in to register.", signIn: true };
  const result = await register({ id: member.id, status: member.status }, String(eventId), answers, new Date(), updatesOptIn === true);
  if (!result.ok) return { ok: false, message: result.message, questionId: result.questionId };
  sendQueuedSoon();
  revalidatePath("/member/events");
  return { ok: true, status: result.data.status, message: result.data.already ? `You're already registered: ${STATUS_LABEL[result.data.status].toLowerCase()}.` : MESSAGES[result.data.status] };
}

export async function cancelRegistrationAction(eventId: string): Promise<{ ok: boolean; message: string }> {
  const member = await signedInMember();
  if (!member) return { ok: false, message: "Sign in first." };
  const result = await cancelRegistration(member.id, String(eventId));
  if (!result.ok) return { ok: false, message: result.message };
  sendQueuedSoon();
  revalidatePath("/member/events");
  const money = result.data.refund === "full"
    ? " Your payment will be refunded in full; Razorpay usually takes 5 to 7 working days."
    : result.data.refund === "not_eligible" ? " It was past this event's refund window, so the payment isn't refunded." : "";
  return { ok: true, message: `Your registration is cancelled. Thanks for letting us know.${money}` };
}

export async function setRemindersAction(on: boolean): Promise<{ ok: boolean; message: string }> {
  const member = await signedInMember();
  if (!member) return { ok: false, message: "Sign in first." };
  await setReminderPreference(member.id, on === true);
  revalidatePath("/member/events");
  return { ok: true, message: on === true ? "Event reminders are on." : "Event reminders are off." };
}

export type PayResult = { ok: true; checkout: CheckoutData } | { ok: false; message: string };

/** Opens (or reuses) the Razorpay order for the member's held seat. */
export async function payAction(eventId: string): Promise<PayResult> {
  const member = await signedInMember();
  if (!member) return { ok: false, message: "Sign in first." };
  const r = await startCheckout(member.id, String(eventId));
  return r.ok ? { ok: true, checkout: r.data } : { ok: false, message: r.message };
}

/** Razorpay Checkout finished in the browser: the server checks it with Razorpay before confirming anything. */
export async function confirmPaymentAction(response: unknown): Promise<{ ok: boolean; message: string }> {
  const member = await signedInMember();
  if (!member) return { ok: false, message: "Sign in first." };
  const input = typeof response === "object" && response !== null ? (response as Record<string, unknown>) : {};
  const r = await confirmCheckout(member.id, input);
  sendQueuedSoon();
  revalidatePath("/member/events");
  if (!r.ok) return { ok: false, message: r.message };
  const messages = {
    confirmed: "Payment received. Your place is confirmed.",
    already: "Payment received. Your place is confirmed.",
    processing: "Payment received. We're confirming it with Razorpay; this page will update shortly. Please don't pay again.",
    refunding: "This payment couldn't be used for a place (your hold had ended, or you'd already paid), so it's being refunded in full.",
    not_ours: "We couldn't match that payment. If money left your account, contact the organizers.",
  } as const;
  return { ok: r.data === "confirmed" || r.data === "already" || r.data === "processing", message: messages[r.data] };
}
