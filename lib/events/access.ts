import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { rows } from "../circle-connect/db.ts";
import type { OperatorScope } from "../circle-connect/access.ts";

// Who may manage events. Super Admins manage every chapter. Chapter Admins and Organizers manage
// only the chapters their role grant is scoped to (or all, if the grant has no chapter).
// Always read from the database for the signed-in member, never from the client.

const EVENT_ROLES = ["super_admin", "chapter_admin", "organizer"];

/** Same shape as the Circle Connect scope, so canOperateOn() and scopeFilter() apply. */
export type EventScope = OperatorScope;

export async function getEventScope(memberId: string): Promise<EventScope | null> {
  const grants = await rows<RowDataPacket>(
    null,
    `SELECT role_slug, scope_chapter_id FROM member_roles
      WHERE member_id = ? AND revoked_at IS NULL AND role_slug IN (${EVENT_ROLES.map(() => "?").join(",")})`,
    [memberId, ...EVENT_ROLES],
  );
  if (grants.length === 0) return null;
  const global = grants.some((g) => g.role_slug === "super_admin" || g.scope_chapter_id === null);
  return { memberId, global, chapterIds: grants.map((g) => g.scope_chapter_id as string | null).filter((c): c is string => Boolean(c)) };
}
