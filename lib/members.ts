import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db.ts";

// All member data access goes through this module. Every query is parameterized.
// Authorization lives here and in lib/auth/session.ts (MySQL has no row-level security).

export type MemberStatus = "application" | "active" | "waitlisted" | "suspended" | "deleted";

export interface MemberAccount {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  status: MemberStatus;
  /** When the member first signed in (account created). */
  memberSince: Date;
  /** Name of the member's primary chapter, if one has been assigned. */
  chapterName: string | null;
}

export interface GoogleProfileInput {
  sub: string;
  email: string;
  name?: string | null;
  picture?: string | null;
}

interface MemberRow extends RowDataPacket {
  id: string;
  email_normalized: string;
  full_name: string;
  avatar_url: string | null;
  status: MemberStatus;
  created_at: Date;
  chapter_name: string | null;
}

const MAX_NAME_LENGTH = 120;
const MAX_URL_LENGTH = 2048;

/** Only https avatars, and only ones that fit the column. */
export function sanitizeAvatarUrl(url: string | null | undefined): string | null {
  if (!url || url.length > MAX_URL_LENGTH) return null;
  try {
    return new URL(url).protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Creates the member on first Google sign-in (status 'application') or refreshes
 * their email/photo on later sign-ins. Keyed by Google's stable subject id, never
 * by email, so a changed or recycled address cannot take over another account.
 * Returns the member id.
 */
export async function upsertGoogleMember(profile: GoogleProfileInput): Promise<string> {
  const db = getDb();
  const email = normalizeEmail(profile.email);
  const name = (profile.name ?? "").trim().slice(0, MAX_NAME_LENGTH);
  const avatar = sanitizeAvatarUrl(profile.picture);

  await db.execute(
    `INSERT INTO member_accounts (id, google_sub, email_normalized, full_name, avatar_url, last_sign_in_at)
     VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE
       email_normalized = VALUES(email_normalized),
       avatar_url = VALUES(avatar_url),
       last_sign_in_at = UTC_TIMESTAMP()`,
    [randomUUID(), profile.sub, email, name, avatar],
  );

  const [rows] = await db.execute<RowDataPacket[]>("SELECT id FROM member_accounts WHERE google_sub = ?", [profile.sub]);
  const id = rows[0]?.id as string | undefined;
  if (!id) throw new Error("Member row missing after upsert");
  return id;
}

export async function findMemberById(id: string): Promise<MemberAccount | null> {
  const [rows] = await getDb().execute<MemberRow[]>(
    `SELECT m.id, m.email_normalized, m.full_name, m.avatar_url, m.status, m.created_at, c.name AS chapter_name
     FROM member_accounts m LEFT JOIN chapters c ON c.id = m.primary_chapter_id
     WHERE m.id = ?`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email_normalized,
    fullName: row.full_name,
    avatarUrl: sanitizeAvatarUrl(row.avatar_url),
    status: row.status,
    memberSince: new Date(row.created_at),
    chapterName: row.chapter_name,
  };
}

/**
 * Local-development only (see lib/auth/dev-bypass.ts): makes sure a stand-in account
 * exists for the bypass role and returns its id. "admin" is an active Super Admin;
 * "member" is a plain applicant. Never called in production builds.
 */
export async function ensureDevBypassMember(role: "admin" | "member"): Promise<string> {
  const id = await upsertGoogleMember({
    sub: `dev-bypass-${role}`,
    email: `dev-${role}@localhost`,
    name: role === "admin" ? "Dev Admin" : "Dev Member",
  });
  if (role === "admin") {
    const db = getDb();
    await db.execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [id]);
    await db.execute(
      `INSERT INTO member_roles (id, member_id, role_slug)
       SELECT ?, ?, 'super_admin' FROM DUAL
       WHERE NOT EXISTS (SELECT 1 FROM member_roles WHERE member_id = ? AND role_slug = 'super_admin' AND revoked_at IS NULL)`,
      [randomUUID(), id, id],
    );
  }
  return id;
}

/** True if the member holds an active, unrevoked Super Admin grant. */
export async function isSuperAdmin(memberId: string): Promise<boolean> {
  const [rows] = await getDb().execute<RowDataPacket[]>(
    "SELECT 1 FROM member_roles WHERE member_id = ? AND role_slug = 'super_admin' AND revoked_at IS NULL LIMIT 1",
    [memberId],
  );
  return rows.length > 0;
}
