import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { rows } from "./db.ts";

// Who may operate Circle Connect. Super Admins see every chapter. Program leads and
// matchmakers see only the chapters their role grant is scoped to (or all, if unscoped).
// Always derived from the database for the signed-in member, never from the client.

const OPERATOR_ROLES = ["super_admin", "connect_lead", "connect_matchmaker"];

export interface OperatorScope {
  memberId: string;
  global: boolean;
  chapterIds: string[];
}

export async function getOperatorScope(memberId: string): Promise<OperatorScope | null> {
  const grants = await rows<RowDataPacket>(
    null,
    `SELECT role_slug, scope_chapter_id FROM member_roles
      WHERE member_id = ? AND revoked_at IS NULL AND role_slug IN (${OPERATOR_ROLES.map(() => "?").join(",")})`,
    [memberId, ...OPERATOR_ROLES],
  );
  if (grants.length === 0) return null;
  const global = grants.some((g) => g.role_slug === "super_admin" || g.scope_chapter_id === null);
  return { memberId, global, chapterIds: grants.map((g) => g.scope_chapter_id as string | null).filter((c): c is string => Boolean(c)) };
}

/** Cases without a chapter are visible only to global operators. */
export function canOperateOn(scope: OperatorScope, chapterId: string | null): boolean {
  return scope.global || (chapterId !== null && scope.chapterIds.includes(chapterId));
}

/** SQL fragment + params restricting a query's `alias.chapter_id` to the operator's scope. */
export function scopeFilter(scope: OperatorScope, alias: string): { sql: string; params: string[] } {
  if (scope.global) return { sql: "1 = 1", params: [] };
  if (scope.chapterIds.length === 0) return { sql: "1 = 0", params: [] };
  return { sql: `${alias}.chapter_id IN (${scope.chapterIds.map(() => "?").join(",")})`, params: scope.chapterIds };
}
