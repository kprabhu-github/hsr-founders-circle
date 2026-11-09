import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../db.ts";
import type { Stage } from "./normalize.ts";
import { normalizeShortlist } from "./display.ts";

// Read side of the startup directory, plus change requests and admin visibility controls.
// Callers check access first (lib/plans.ts). Hidden startups are never returned to members.

export const PAGE_SIZE = 24;
export const MAX_PAGE = 200;

export const STAGE_LABEL: Record<Stage, string> = {
  ideation: "Ideation", pre_mvp: "Pre-MVP", mvp: "MVP", beta: "Beta", revenue: "Revenue", growth: "Growth", expansion: "Expansion",
};
const STAGES = Object.keys(STAGE_LABEL) as Stage[];

export interface DirectoryFilters { q?: string; sector?: string; city?: string; stage?: string; model?: string; year?: string; tag?: string; page?: number }

export interface StartupCard {
  slug: string; name: string; city: string | null; sector: string | null; stage: Stage | null; businessModel: string | null;
  teamSize: string | null; summary: string; editions: string[]; latestYear: number;
}

export interface StartupProfile extends StartupCard {
  id: string; websiteUrl: string | null; fundingStatus: string | null; description: string | null; problem: string | null;
  targetCustomer: string | null; usps: string | null; founders: { name: string; linkedinUrl: string | null }[]; status: "listed" | "hidden";
}

const json = <T,>(v: unknown, fallback: T): T => (v == null ? fallback : typeof v === "string" ? (JSON.parse(v) as T) : (v as T));
const like = (s: string) => `%${s.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
const shortText = (s: string | null, n = 180) => (!s ? "" : s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

function toCard(r: RowDataPacket): StartupCard {
  return {
    slug: r.slug, name: r.name, city: r.city, sector: r.sector, stage: r.stage, businessModel: r.business_model, teamSize: r.team_size,
    summary: shortText(r.description), editions: json<string[]>(r.editions, []), latestYear: r.latest_year,
  };
}

function where(f: DirectoryFilters): { sql: string; params: (string | number)[] } {
  const parts = ["status = 'listed'"];
  const params: (string | number)[] = [];
  const text = (v: string | undefined, max = 80) => (v ?? "").trim().slice(0, max);
  if (text(f.q, 60)) {
    parts.push("(name LIKE ? OR description LIKE ? OR sector LIKE ? OR problem LIKE ?)");
    const l = like(text(f.q, 60));
    params.push(l, l, l, l);
  }
  if (text(f.sector)) { parts.push("sector = ?"); params.push(text(f.sector)); }
  if (text(f.city)) { parts.push("city = ?"); params.push(text(f.city)); }
  if (STAGES.includes(f.stage as Stage)) { parts.push("stage = ?"); params.push(f.stage as string); }
  if (text(f.model, 20)) { parts.push("business_model LIKE ?"); params.push(like(text(f.model, 20))); }
  const year = Number(f.year);
  if (Number.isInteger(year) && year >= 2020 && year <= 2100) { parts.push("JSON_SEARCH(editions, 'one', ?) IS NOT NULL"); params.push(`Conquest '${String(year).slice(2)}`); }
  // Shortlist labels ("Top 300") match that shortlist in any year. Labels are letters, digits and spaces only.
  const shortlist = normalizeShortlist(f.tag);
  if (shortlist) { parts.push("JSON_SEARCH(editions, 'one', ?) IS NOT NULL"); params.push(`% · ${shortlist}`); }
  return { sql: parts.join(" AND "), params };
}

export async function listStartups(f: DirectoryFilters): Promise<{ cards: StartupCard[]; total: number; page: number; pages: number }> {
  const w = where(f);
  const [[count]] = await getDb().execute<RowDataPacket[]>(`SELECT COUNT(*) AS n FROM startups WHERE ${w.sql}`, w.params);
  const total = Number(count.n);
  const pages = Math.max(1, Math.min(MAX_PAGE, Math.ceil(total / PAGE_SIZE)));
  const page = Math.max(1, Math.min(pages, Math.floor(f.page ?? 1)));
  const [rows] = await getDb().execute<RowDataPacket[]>(
    `SELECT slug, name, city, sector, stage, business_model, team_size, description, editions, latest_year FROM startups
      WHERE ${w.sql} ORDER BY latest_year DESC, (JSON_LENGTH(editions) > 1) DESC, name ASC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    w.params,
  );
  return { cards: rows.map(toCard), total, page, pages };
}

export interface Facets { total: number; sectors: [string, number][]; cities: [string, number][]; stages: [Stage, number][]; years: number[]; tags: [string, number][] }

let facetCache: { at: number; value: Facets } | null = null;
const FACET_TTL_MS = 5 * 60 * 1000;

/** Counts for filters and the free teaser. Aggregates only: no names. Cached for a few minutes. */
export async function getFacets(): Promise<Facets> {
  if (facetCache && Date.now() - facetCache.at < FACET_TTL_MS) return facetCache.value;
  const db = getDb();
  const q = async (col: string, limit: number) => {
    const [rows] = await db.execute<RowDataPacket[]>(`SELECT ${col} AS v, COUNT(*) AS n FROM startups WHERE status = 'listed' AND ${col} IS NOT NULL GROUP BY ${col} ORDER BY n DESC LIMIT ${limit}`);
    return rows.map((r) => [r.v, Number(r.n)] as [string, number]);
  };
  const [[t]] = await db.execute<RowDataPacket[]>("SELECT COUNT(*) AS n FROM startups WHERE status = 'listed'");
  const [years] = await db.execute<RowDataPacket[]>("SELECT DISTINCT latest_year AS y FROM startups WHERE status = 'listed' ORDER BY y DESC");
  const [tagRows] = await db.execute<RowDataPacket[]>(
    `SELECT SUBSTRING_INDEX(jt.tag, ' · ', -1) AS v, COUNT(DISTINCT s.id) AS n
      FROM startups s, JSON_TABLE(s.editions, '$[*]' COLUMNS (tag VARCHAR(120) PATH '$')) jt
      WHERE s.status = 'listed' AND jt.tag LIKE '% · %' GROUP BY v ORDER BY n DESC, v ASC LIMIT 40`,
  );
  const value: Facets = {
    total: Number(t.n), sectors: await q("sector", 40), cities: await q("city", 40), stages: (await q("stage", 10)) as [Stage, number][],
    years: years.map((r) => Number(r.y)), tags: tagRows.map((r) => [r.v, Number(r.n)] as [string, number]),
  };
  facetCache = { at: Date.now(), value };
  return value;
}

export function clearFacetCache() { facetCache = null; }

export async function getStartup(slug: string, includeHidden = false): Promise<StartupProfile | null> {
  if (!/^[a-z0-9-]{1,140}$/.test(slug)) return null;
  const [rows] = await getDb().execute<RowDataPacket[]>("SELECT * FROM startups WHERE slug = ?", [slug]);
  const r = rows[0];
  if (!r || (r.status !== "listed" && !includeHidden)) return null;
  const [founders] = await getDb().execute<RowDataPacket[]>("SELECT name, linkedin_url FROM startup_founders WHERE startup_id = ? ORDER BY position", [r.id]);
  return {
    ...toCard(r), id: r.id, websiteUrl: r.website_url, fundingStatus: r.funding_status, description: r.description, problem: r.problem,
    targetCustomer: r.target_customer, usps: r.usps, status: r.status, founders: founders.map((f) => ({ name: f.name, linkedinUrl: f.linkedin_url })),
  };
}

// ------------------------------------------------------------- change requests and visibility

export type Result = { ok: true } | { ok: false; message: string };

export async function requestChange(memberId: string, slug: string, kind: "remove" | "correct", note: string): Promise<Result> {
  if (kind !== "remove" && kind !== "correct") return { ok: false, message: "Choose remove or correct." };
  const text = note.replace(/\s+/g, " ").trim().slice(0, 1000);
  if (kind === "correct" && text.length < 10) return { ok: false, message: "Say what should be corrected." };
  const [rows] = await getDb().execute<RowDataPacket[]>("SELECT id FROM startups WHERE slug = ?", [slug]);
  if (!rows[0]) return { ok: false, message: "Startup not found." };
  try {
    await getDb().execute("INSERT INTO startup_change_requests (id, startup_id, member_id, kind, note) VALUES (?, ?, ?, ?, ?)", [randomUUID(), rows[0].id, memberId, kind, text]);
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") return { ok: false, message: "You already have an open request for this startup." };
    throw error;
  }
  return { ok: true };
}

export interface ChangeRequest { id: string; startupName: string; slug: string; status: string; startupStatus: string; kind: string; note: string; memberName: string; memberEmail: string; createdAt: Date }

export async function listChangeRequests(): Promise<ChangeRequest[]> {
  const [rows] = await getDb().execute<RowDataPacket[]>(
    `SELECT c.id, c.kind, c.note, c.status, c.created_at, s.name, s.slug, s.status AS startup_status, m.full_name, m.email_normalized
       FROM startup_change_requests c JOIN startups s ON s.id = c.startup_id JOIN member_accounts m ON m.id = c.member_id
      ORDER BY c.status = 'open' DESC, c.created_at DESC LIMIT 200`,
  );
  return rows.map((r) => ({ id: r.id, startupName: r.name, slug: r.slug, status: r.status, startupStatus: r.startup_status, kind: r.kind, note: r.note, memberName: r.full_name, memberEmail: r.email_normalized, createdAt: r.created_at }));
}

async function auditStartup(adminId: string, action: string, startupId: string, detail: Record<string, unknown>) {
  await getDb().execute("INSERT INTO audit_events (id, actor_id, action, entity_type, entity_id, detail) VALUES (?, ?, ?, 'startup', ?, ?)", [randomUUID(), adminId, action, startupId, JSON.stringify(detail)]);
}

export async function setStartupVisibility(adminId: string, slug: string, status: "listed" | "hidden", reason: string): Promise<Result> {
  const why = reason.replace(/\s+/g, " ").trim().slice(0, 300);
  if (status === "hidden" && why.length < 5) return { ok: false, message: "Give a reason for hiding it." };
  const [rows] = await getDb().execute<RowDataPacket[]>("SELECT id FROM startups WHERE slug = ?", [slug]);
  if (!rows[0]) return { ok: false, message: "Startup not found." };
  await getDb().execute("UPDATE startups SET status = ?, hidden_reason = ? WHERE id = ?", [status, status === "hidden" ? why : null, rows[0].id]);
  await auditStartup(adminId, `startup.${status}`, rows[0].id, { reason: why });
  clearFacetCache();
  return { ok: true };
}

export async function resolveChangeRequest(adminId: string, requestId: string, outcome: "done" | "rejected"): Promise<Result> {
  const [rows] = await getDb().execute<RowDataPacket[]>("SELECT startup_id FROM startup_change_requests WHERE id = ? AND status = 'open'", [requestId]);
  if (!rows[0]) return { ok: false, message: "Request not found or already resolved." };
  await getDb().execute("UPDATE startup_change_requests SET status = ?, resolved_by = ?, resolved_at = UTC_TIMESTAMP() WHERE id = ?", [outcome, adminId, requestId]);
  await auditStartup(adminId, `startup.request_${outcome}`, rows[0].startup_id, { requestId });
  return { ok: true };
}

export interface ImportBatch { id: string; sourceLabel: string; fileName: string; consentBasis: string; rowsRead: number; created: number; updated: number; skipped: number; createdAt: Date }

export async function listImportBatches(): Promise<ImportBatch[]> {
  const [rows] = await getDb().execute<RowDataPacket[]>("SELECT * FROM startup_import_batches ORDER BY created_at DESC LIMIT 50");
  return rows.map((r) => ({ id: r.id, sourceLabel: r.source_label, fileName: r.file_name, consentBasis: r.consent_basis, rowsRead: r.rows_read, created: r.startups_created, updated: r.startups_updated, skipped: r.rows_skipped, createdAt: r.created_at }));
}
