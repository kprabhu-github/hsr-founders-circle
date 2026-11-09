"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/auth/session";
import { grantPremium, revokePremium } from "@/lib/plans";
import { resolveChangeRequest, setStartupVisibility } from "@/lib/startups/directory";

// Super Admin only. Re-checked on the server for every action.

export type AdminActionResult = { ok: true; message: string } | { ok: false; message: string };

async function superAdminId(): Promise<string | null> {
  const m = await getCurrentMember();
  return m && m.isSuperAdmin && m.status !== "suspended" && m.status !== "deleted" ? m.id : null;
}

const done = (r: { ok: true } | { ok: false; message: string }, message: string): AdminActionResult => {
  if (!r.ok) return r;
  revalidatePath("/admin/startups");
  return { ok: true, message };
};

export async function grantPremiumAction(email: string, months: string, note: string): Promise<AdminActionResult> {
  const id = await superAdminId();
  if (!id) return { ok: false, message: "Super Admins only." };
  const m = months === "none" ? null : Number(months);
  return done(await grantPremium(id, String(email), m, String(note ?? "")), "Premium granted.");
}

export async function revokePremiumAction(planId: string): Promise<AdminActionResult> {
  const id = await superAdminId();
  if (!id) return { ok: false, message: "Super Admins only." };
  return done(await revokePremium(id, String(planId)), "Premium revoked.");
}

export async function visibilityAction(slug: string, status: string, reason: string): Promise<AdminActionResult> {
  const id = await superAdminId();
  if (!id) return { ok: false, message: "Super Admins only." };
  if (status !== "listed" && status !== "hidden") return { ok: false, message: "Unknown status." };
  return done(await setStartupVisibility(id, String(slug).trim().toLowerCase(), status, String(reason ?? "")), status === "hidden" ? "Hidden from members." : "Listed again.");
}

export async function resolveRequestAction(requestId: string, outcome: string): Promise<AdminActionResult> {
  const id = await superAdminId();
  if (!id) return { ok: false, message: "Super Admins only." };
  if (outcome !== "done" && outcome !== "rejected") return { ok: false, message: "Unknown outcome." };
  return done(await resolveChangeRequest(id, String(requestId), outcome), "Request resolved.");
}
