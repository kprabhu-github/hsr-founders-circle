import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db.ts";
import { isPlanActive, type PlanRow } from "./plans-rules.ts";

// Membership plans. Premium unlocks member features such as the startup directory. It is kept
// separate from founder verification and admin roles: paying never verifies anyone.
// Everything here takes member ids from the server session, never from the browser.

export { isPlanActive, type PlanRow };

export interface MemberAccess { premium: boolean; reason: "plan" | "staff" | null; endsAt: Date | null }

/** Premium members, plus Super Admins (staff access, so they can run and support the feature). */
export async function getMemberAccess(memberId: string, now = new Date()): Promise<MemberAccess> {
  const [plans] = await getDb().execute<RowDataPacket[]>(
    "SELECT starts_at, ends_at, revoked_at FROM member_plans WHERE member_id = ? AND plan = 'premium' AND revoked_at IS NULL ORDER BY ends_at IS NULL DESC, ends_at DESC",
    [memberId],
  );
  const active = (plans as PlanRow[]).find((p) => isPlanActive(p, now));
  if (active) return { premium: true, reason: "plan", endsAt: active.ends_at };
  const [staff] = await getDb().execute<RowDataPacket[]>(
    "SELECT 1 FROM member_roles WHERE member_id = ? AND role_slug = 'super_admin' AND revoked_at IS NULL LIMIT 1",
    [memberId],
  );
  return staff.length ? { premium: true, reason: "staff", endsAt: null } : { premium: false, reason: null, endsAt: null };
}

export interface PlanListing { id: string; memberId: string; name: string; email: string; startsAt: Date; endsAt: Date | null; grantedBy: string | null; note: string; active: boolean }

export async function listPremiumPlans(now = new Date()): Promise<PlanListing[]> {
  const [rows] = await getDb().execute<RowDataPacket[]>(
    `SELECT p.id, p.member_id, p.starts_at, p.ends_at, p.revoked_at, p.note, m.full_name, m.email_normalized, g.full_name AS granted_name
       FROM member_plans p JOIN member_accounts m ON m.id = p.member_id LEFT JOIN member_accounts g ON g.id = p.granted_by
      WHERE p.plan = 'premium' AND p.revoked_at IS NULL ORDER BY p.created_at DESC LIMIT 500`,
  );
  return rows.map((r) => ({
    id: r.id, memberId: r.member_id, name: r.full_name || "Member", email: r.email_normalized, startsAt: r.starts_at, endsAt: r.ends_at,
    grantedBy: r.granted_name, note: r.note, active: isPlanActive(r as PlanRow, now),
  }));
}

export type PlanResult = { ok: true } | { ok: false; message: string };

async function audit(actorId: string, action: string, memberId: string, detail: Record<string, unknown>) {
  await getDb().execute("INSERT INTO audit_events (id, actor_id, action, entity_type, entity_id, detail) VALUES (?, ?, ?, 'member_plan', ?, ?)", [randomUUID(), actorId, action, memberId, JSON.stringify(detail)]);
}

/** Super Admins only (checked by the caller). Finds the member by sign-in email. */
export async function grantPremium(adminId: string, email: string, months: number | null, note: string): Promise<PlanResult> {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+$/.test(clean)) return { ok: false, message: "Enter the member's sign-in email." };
  if (months !== null && (!Number.isInteger(months) || months < 1 || months > 60)) return { ok: false, message: "Choose 1–60 months, or no end date." };
  const [members] = await getDb().execute<RowDataPacket[]>("SELECT id, status FROM member_accounts WHERE email_normalized = ? AND status <> 'deleted' ORDER BY created_at LIMIT 2", [clean]);
  if (members.length === 0) return { ok: false, message: "No member has signed in with that email yet. They need to sign in once first." };
  if (members.length > 1) return { ok: false, message: "Two accounts share that email. Resolve the duplicate before granting Premium." };
  const member = members[0];
  if (member.status === "suspended") return { ok: false, message: "That account is suspended." };
  const now = new Date();
  const ends = months ? new Date(now.getTime()) : null;
  if (ends && months) ends.setUTCMonth(ends.getUTCMonth() + months);
  await getDb().execute(
    "INSERT INTO member_plans (id, member_id, plan, source, starts_at, ends_at, granted_by, note) VALUES (?, ?, 'premium', 'admin', ?, ?, ?, ?)",
    [randomUUID(), member.id, now, ends, adminId, note.trim().slice(0, 300)],
  );
  await audit(adminId, "plan.premium_granted", member.id, { months, note: note.trim().slice(0, 300) });
  return { ok: true };
}

export async function revokePremium(adminId: string, planId: string): Promise<PlanResult> {
  const [rows] = await getDb().execute<RowDataPacket[]>("SELECT member_id FROM member_plans WHERE id = ? AND revoked_at IS NULL", [planId]);
  if (!rows[0]) return { ok: false, message: "Plan not found or already revoked." };
  await getDb().execute("UPDATE member_plans SET revoked_at = UTC_TIMESTAMP(), revoked_by = ? WHERE id = ? AND revoked_at IS NULL", [adminId, planId]);
  await audit(adminId, "plan.premium_revoked", rows[0].member_id, { planId });
  return { ok: true };
}
