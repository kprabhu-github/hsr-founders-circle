"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/session";
import { RateLimiter, HOUR_MS } from "@/lib/idea-tools/rate-limit";
import { savePreferences, saveDraft, submitAssessment } from "@/lib/circle-connect/profiles";
import { answerClarification, requestIntroduction, respondToInvitation, saveOutcome, updateConversation, withdrawRequest, type Decision } from "@/lib/circle-connect/intros";

// Member actions for Circle Connect. The member is always the signed-in account: no action
// accepts a member id, role or consent state from the browser. Suspended accounts are refused.

export type ActionResult = { ok: true; message?: string; status?: string } | { ok: false; message: string; stepId?: string; errors?: Record<string, string> };

const BLOCKED = new Set(["suspended", "deleted"]);
const limiter = new RateLimiter();
const RULES = { draft: { max: 300, windowMs: HOUR_MS }, write: { max: 40, windowMs: HOUR_MS } };

async function memberId(kind: keyof typeof RULES): Promise<string | ActionResult> {
  const member = await getCurrentMember();
  if (!member) return { ok: false, message: "Please sign in again." };
  if (BLOCKED.has(member.status)) return { ok: false, message: "Your account can't use Circle Connect right now." };
  if (!limiter.take(`${kind}:${member.id}`, RULES[kind]).ok) return { ok: false, message: "That's a lot of changes in a short time. Try again in a little while." };
  return member.id;
}

const done = (paths: string[], r: { ok: true; data?: unknown } | { ok: false; message: string }, message?: string): ActionResult => {
  if (!r.ok) return { ok: false, message: r.message };
  for (const p of paths) revalidatePath(p);
  const status = typeof r.data === "object" && r.data !== null && "status" in r.data ? String((r.data as { status: unknown }).status) : undefined;
  return { ok: true, message, status };
};

const BASE = "/member/customer-growth";

export async function saveDraftAction(answers: unknown): Promise<ActionResult> {
  const id = await memberId("draft");
  if (typeof id !== "string") return id;
  const r = await saveDraft(id, answers);
  return r.ok ? { ok: true } : { ok: false, message: r.message };
}

export async function submitAssessmentAction(answers: unknown): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  const r = await submitAssessment(id, answers);
  if (!r.ok) return { ok: false, message: r.message, stepId: "stepId" in r ? r.stepId : undefined, errors: "errors" in r ? r.errors : undefined };
  revalidatePath(BASE);
  return { ok: true };
}

export async function savePreferencesAction(raw: Record<string, unknown>): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  return done([BASE, `${BASE}/preferences`], await savePreferences(id, raw), "Saved.");
}

export async function requestIntroAction(candidateId: string, raw: Record<string, unknown>): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  return done([BASE, `${BASE}/connections`], await requestIntroduction(id, String(candidateId), raw), "Request sent for review.");
}

const DECISIONS: readonly Decision[] = ["accept", "decline", "clarify", "mute"];

export async function respondAction(introId: string, decision: string, raw: Record<string, unknown>): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  if (!DECISIONS.includes(decision as Decision)) return { ok: false, message: "Unknown choice." };
  const r = await respondToInvitation(id, String(introId), decision as Decision, raw);
  if (r.ok && r.data.status === "expired") return { ok: false, message: "This invitation has expired." };
  return done([BASE, `${BASE}/connections`], r);
}

export async function withdrawAction(introId: string): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  return done([BASE, `${BASE}/connections`], await withdrawRequest(id, String(introId)), "Withdrawn.");
}

export async function answerClarificationAction(introId: string, answer: string): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  return done([BASE, `${BASE}/connections`], await answerClarification(id, String(introId), String(answer)), "Sent.");
}

export async function conversationAction(introId: string, to: string): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  if (to !== "conversation_scheduled" && to !== "conversation_completed" && to !== "closed") return { ok: false, message: "Unknown update." };
  return done([BASE, `${BASE}/connections`], await updateConversation(id, String(introId), to));
}

export async function outcomeAction(introId: string, raw: Record<string, unknown>): Promise<ActionResult> {
  const id = await memberId("write");
  if (typeof id !== "string") return id;
  return done([BASE, `${BASE}/connections`], await saveOutcome(id, String(introId), raw), "Thanks, that helps us improve.");
}
