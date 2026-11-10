"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/session";
import { getOperatorScope, type OperatorScope } from "@/lib/circle-connect/access";
import { updateTriage } from "@/lib/circle-connect/admin";
import { closeAsOperator, inviteRecipient, startReview, suggestCandidate } from "@/lib/circle-connect/intros";
import { PURPOSES, type Purpose } from "@/lib/circle-connect/states";
import { isMemberAiEnabled, type MatchNote } from "@/lib/circle-connect/ai-notes";
import { draftMatchNotes } from "@/lib/circle-connect/ai-notes.server";
import { AiToolError, isAiConfigured } from "@/lib/idea-tools/ai/claude.server";
import { DAY_MS, RateLimiter, readLimit } from "@/lib/idea-tools/rate-limit";

// Operator actions. The operator and their chapter scope are rebuilt from the database on
// every call; hidden buttons are never the only protection.

export type AdminResult = { ok: true; message?: string } | { ok: false; message: string };

async function operator(): Promise<OperatorScope | AdminResult> {
  const member = await getCurrentMember();
  if (!member || member.status === "suspended" || member.status === "deleted") return { ok: false, message: "Please sign in again." };
  const scope = await getOperatorScope(member.id);
  return scope ?? { ok: false, message: "You don't have a Circle Connect operator role." };
}

const isScope = (x: OperatorScope | AdminResult): x is OperatorScope => "memberId" in x;

function finish(profileId: string, r: { ok: true } | { ok: false; message: string }, message: string): AdminResult {
  if (!r.ok) return { ok: false, message: r.message };
  revalidatePath("/admin/customer-growth");
  revalidatePath(`/admin/customer-growth/requests/${profileId}`);
  return { ok: true, message };
}

export async function triageAction(profileId: string, update: { triage?: string; assignToMe?: boolean; unassign?: boolean; readiness?: string; overrideReason?: string; note?: string }): Promise<AdminResult> {
  const scope = await operator();
  if (!isScope(scope)) return scope;
  return finish(profileId, await updateTriage(scope, String(profileId), update), "Case updated.");
}

export async function suggestAction(profileId: string, candidateId: string, purpose: string): Promise<AdminResult> {
  const scope = await operator();
  if (!isScope(scope)) return scope;
  if (!PURPOSES.includes(purpose as Purpose)) return { ok: false, message: "Unknown purpose." };
  return finish(profileId, await suggestCandidate(scope, String(profileId), String(candidateId), purpose as Purpose), "Suggested to the founder (without the helper's name).");
}

export async function reviewAction(profileId: string, introId: string): Promise<AdminResult> {
  const scope = await operator();
  if (!isScope(scope)) return scope;
  return finish(profileId, await startReview(scope, String(introId)), "Marked as under review.");
}

export async function inviteAction(profileId: string, introId: string, text: string): Promise<AdminResult> {
  const scope = await operator();
  if (!isScope(scope)) return scope;
  return finish(profileId, await inviteRecipient(scope, String(introId), String(text)), "Invitation sent in-app. Nothing is emailed.");
}

export async function closeAction(profileId: string, introId: string, reason: string): Promise<AdminResult> {
  const scope = await operator();
  if (!isScope(scope)) return scope;
  return finish(profileId, await closeAsOperator(scope, String(introId), String(reason)), "Request closed.");
}

export type MatchNotesResult =
  | { status: "ok"; notes: MatchNote[] }
  | { status: "disabled" }
  | { status: "limited"; retryMinutes: number }
  | { status: "error"; message: string };

const aiLimiter = new RateLimiter();
const NOTES_PER_OPERATOR = { max: readLimit(process.env.AI_MATCH_NOTES_DAILY_LIMIT, 40), windowMs: DAY_MS };

/** Drafts AI notes for the top candidates. Nothing is saved and nobody is contacted. */
export async function draftMatchNotesAction(profileId: string, purpose: string): Promise<MatchNotesResult> {
  const scope = await operator();
  if (!isScope(scope)) return { status: "error", message: scope.ok ? "Please sign in again." : scope.message };
  if (!PURPOSES.includes(purpose as Purpose)) return { status: "error", message: "Unknown purpose." };
  if (!isAiConfigured() || !isMemberAiEnabled()) return { status: "disabled" };

  const key = `notes:${scope.memberId}`;
  const take = aiLimiter.take(key, NOTES_PER_OPERATOR);
  if (!take.ok) return { status: "limited", retryMinutes: Math.max(1, Math.ceil(take.retryAfterMs / 60_000)) };
  try {
    const r = await draftMatchNotes(scope, String(profileId), purpose as Purpose);
    if (!r.ok) {
      aiLimiter.refund(key);
      return { status: "error", message: r.message };
    }
    return { status: "ok", notes: r.data };
  } catch (error) {
    // Only give the use back when the API never produced output (busy, server error, network).
    if (error instanceof AiToolError && error.reason === "upstream") aiLimiter.refund(key);
    console.error("[circle-connect] AI match notes failed", { profileId, reason: error instanceof AiToolError ? error.reason : "unknown", error });
    return { status: "error", message: error instanceof AiToolError ? error.message : "Something went wrong. Nothing was changed." };
  }
}
