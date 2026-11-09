import "server-only";
import { randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDb } from "../db.ts";
import { slugify, type StartupRecord } from "./normalize.ts";

// Writes cleaned startup records. Upserts by normalised name so re-importing a file (or a later
// year) updates the same startup instead of duplicating it. Hidden startups stay hidden.

export interface BatchInfo { sourceLabel: string; fileName: string; fileSha256: string; consentBasis: string; rowsRead: number; skipped: number }
export interface ImportResult { batchId: string; created: number; updated: number }

async function uniqueSlug(conn: PoolConnection, name: string, existingId: string | null): Promise<string> {
  const base = slugify(name);
  for (let n = 1; n < 500; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const [rows] = await conn.execute<RowDataPacket[]>("SELECT id FROM startups WHERE slug = ?", [candidate]);
    if (rows.length === 0 || rows[0].id === existingId) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 8)}`;
}

export async function importRecords(records: StartupRecord[], batch: BatchInfo): Promise<ImportResult> {
  if (batch.consentBasis.trim().length < 20) throw new Error("Describe the consent basis (at least 20 characters): what founders agreed to, and where the written consent is kept.");
  const conn = await getDb().getConnection();
  try {
    await conn.beginTransaction();
    const batchId = randomUUID();
    await conn.execute(
      "INSERT INTO startup_import_batches (id, source_label, file_name, file_sha256, consent_basis, rows_read, rows_skipped) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [batchId, batch.sourceLabel, batch.fileName.slice(0, 255), batch.fileSha256, batch.consentBasis.trim(), batch.rowsRead, batch.skipped],
    );
    let created = 0;
    let updated = 0;
    for (const r of records) {
      const [existing] = await conn.execute<RowDataPacket[]>("SELECT id, editions, latest_year FROM startups WHERE name_key = ? FOR UPDATE", [r.nameKey]);
      const prev = existing[0];
      const prevEditions: string[] = prev ? (typeof prev.editions === "string" ? JSON.parse(prev.editions) : prev.editions) : [];
      const editions = JSON.stringify([...new Set([...prevEditions, ...r.editions])].slice(0, 40));
      const newer = !prev || r.year >= Number(prev.latest_year);
      const id: string = prev?.id ?? randomUUID();
      const fields = [r.websiteUrl, r.city, r.sector, r.businessModel, r.stage, r.teamSize, r.fundingStatus, r.description, r.problem, r.targetCustomer, r.usps];
      if (!prev) {
        await conn.execute(
          `INSERT INTO startups (id, slug, name, name_key, website_url, city, sector, business_model, stage, team_size, funding_status, description, problem, target_customer, usps, editions, latest_year, last_batch_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, await uniqueSlug(conn, r.name, null), r.name, r.nameKey, ...fields, editions, r.year, batchId],
        );
        created++;
      } else if (newer) {
        // Newer data wins, but never blanks out a field the newer file left empty.
        await conn.execute(
          `UPDATE startups SET name = ?, website_url = COALESCE(?, website_url), city = COALESCE(?, city), sector = COALESCE(?, sector),
             business_model = COALESCE(?, business_model), stage = COALESCE(?, stage), team_size = COALESCE(?, team_size),
             funding_status = COALESCE(?, funding_status), description = COALESCE(?, description), problem = COALESCE(?, problem),
             target_customer = COALESCE(?, target_customer), usps = COALESCE(?, usps), editions = ?, latest_year = ?, last_batch_id = ?
           WHERE id = ?`,
          [r.name, ...fields, editions, r.year, batchId, id],
        );
        updated++;
      } else {
        await conn.execute("UPDATE startups SET editions = ? WHERE id = ?", [editions, id]);
        updated++;
      }
      if (newer && r.founders.length) {
        await conn.execute("DELETE FROM startup_founders WHERE startup_id = ?", [id]);
        for (const [i, f] of r.founders.entries()) {
          await conn.execute("INSERT INTO startup_founders (id, startup_id, position, name, linkedin_url) VALUES (?, ?, ?, ?, ?)", [randomUUID(), id, i + 1, f.name, f.linkedinUrl]);
        }
      }
    }
    await conn.execute("UPDATE startup_import_batches SET startups_created = ?, startups_updated = ? WHERE id = ?", [created, updated, batchId]);
    await conn.commit();
    return { batchId, created, updated };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
