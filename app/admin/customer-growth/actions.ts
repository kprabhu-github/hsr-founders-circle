"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/session";
import { getOperatorScope, type OperatorScope } from "@/lib/circle-connect/access";
import { updateTriage } from "@/lib/circle-connect/admin";
import { closeAsOperator, inviteRecipient, startReview, suggestCandidate } from "@/lib/circle-connect/intros";
import { PURPOSES, type Purpose } from "@/lib/circle-connect/states";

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
