import "server-only";
import { randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDb } from "../db.ts";
import { POLICY_VERSION } from "./assessment.ts";

// Shared plumbing for Circle Connect: transactions, the audit trail, the consent ledger and
// one result shape. Every mutation runs inside withTx() and writes at least one audit row.

export type Fail = { ok: false; code: "not_found" | "forbidden" | "invalid_state" | "limit" | "not_eligible" | "duplicate" | "invalid"; message: string };
export type Result<T = undefined> = { ok: true; data: T } | Fail;

export const ok = <T,>(data: T): Result<T> => ({ ok: true, data });
export const fail = (code: Fail["code"], message: string): Fail => ({ ok: false, code, message });

export async function withTx<T>(work: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await getDb().getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    // A failed business check returns { ok: false }: roll back anything partly written.
    if (typeof result === "object" && result !== null && (result as { ok?: boolean }).ok === false) await conn.rollback();
    else await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function audit(conn: PoolConnection, actorId: string | null, action: string, entityType: "growth_profile" | "intro" | "preferences" | "candidate", entityId: string, detail?: Record<string, unknown>): Promise<void> {
  await conn.execute(
    "INSERT INTO audit_events (id, actor_id, action, entity_type, entity_id, detail) VALUES (?, ?, ?, ?, ?, ?)",
    [randomUUID(), actorId, action, entityType, entityId, detail ? JSON.stringify(detail) : null],
  );
}

export type ConsentPurpose = "connect_suggest_me" | "connect_etiquette" | "connect_as_buyer" | "connect_as_connector" | "connect_as_mentor" | "connect_as_partner" | "connect_share_email";

export async function logConsent(conn: PoolConnection, memberId: string, purpose: ConsentPurpose, granted: boolean, contextId: string | null = null): Promise<void> {
  await conn.execute(
    "INSERT INTO consent_log (id, member_id, purpose, granted, policy_version, context_id) VALUES (?, ?, ?, ?, ?, ?)",
    [randomUUID(), memberId, purpose, granted ? 1 : 0, POLICY_VERSION, contextId],
  );
}

/** mysql2 parses JSON columns on MySQL; MariaDB returns them as text. */
export function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "ER_DUP_ENTRY";
}

export async function rows<T extends RowDataPacket>(conn: PoolConnection | null, sql: string, params: (string | number | null)[] = []): Promise<T[]> {
  const [result] = await (conn ?? getDb()).execute<T[]>(sql, params);
  return result;
}
