"use server";

import { getCurrentMember } from "@/lib/auth/session";
import { getMemberAccess } from "@/lib/plans";
import { requestChange } from "@/lib/startups/directory";
import { HOUR_MS, RateLimiter } from "@/lib/idea-tools/rate-limit";

const limiter = new RateLimiter();

export type ChangeResult = { ok: true } | { ok: false; message: string };

/** "This is my startup": ask organizers to correct or remove a listing. Premium not required to ask. */
export async function requestChangeAction(slug: string, kind: string, note: string): Promise<ChangeResult> {
  const member = await getCurrentMember();
  if (!member || member.status === "suspended" || member.status === "deleted") return { ok: false, message: "Please sign in again." };
  if (!limiter.take(`startup-change:${member.id}`, { max: 10, windowMs: HOUR_MS }).ok) return { ok: false, message: "Too many requests. Try again later." };
  // Profiles are only visible with access, so a request without it can only come from a crafted call.
  if (!(await getMemberAccess(member.id)).premium) return { ok: false, message: "Use the contact link on the directory page instead." };
  return requestChange(member.id, String(slug), kind === "remove" ? "remove" : "correct", String(note ?? ""));
}
