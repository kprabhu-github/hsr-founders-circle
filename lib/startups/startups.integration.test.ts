// Runs against the DB_* database (npm run test:db). Skipped when not configured.
// Creates its own members and startups (unique per run) and deletes only those.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getDb } from "../db.ts";
import { cleanUp } from "../testing/cleanup.ts";
import { upsertGoogleMember } from "../members.ts";
import { getMemberAccess, grantPremium, revokePremium } from "../plans.ts";
import { clearFacetCache, getFacets, getStartup, listStartups, requestChange, setStartupVisibility } from "./directory.ts";
import { importRecords } from "./store.ts";
import type { StartupRecord } from "./normalize.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `sd${randomUUID().slice(0, 8)}`;
const memberIds: string[] = [];
const batchIds: string[] = [];
const CONSENT = "Test import: founders consented in writing (integration test fixture).";

const rec = (name: string, over: Partial<StartupRecord> = {}): StartupRecord => ({
  name, nameKey: `${RUN}${name.toLowerCase().replace(/[^a-z0-9]/g, "")}`, websiteUrl: "https://example.com/", city: "Bengaluru", sector: "Fintech",
  businessModel: "B2B", stage: "mvp", teamSize: "1-10", fundingStatus: "Bootstrapped", description: `${name} builds ledgers for SMEs.`,
  problem: "Slow reconciliation.", targetCustomer: "SME finance teams.", usps: "Fast.", founders: [{ name: "Asha", linkedinUrl: "https://linkedin.com/in/asha" }],
  editions: ["Conquest '25", "Conquest '25 · Top 100"], year: 2025, ...over,
});

async function member(key: string): Promise<string> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [id]);
  memberIds.push(id);
  return id;
}

describe("startup directory (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  after(async () => {
    const db = getDb();
    await cleanUp(db, async () => {
      const [ids] = await db.query<import("mysql2").RowDataPacket[]>("SELECT id FROM startups WHERE name_key LIKE ?", [`${RUN}%`]);
      const startupIds = ids.map((r) => r.id as string);
      if (startupIds.length) {
        const s = startupIds.map(() => "?").join(",");
        await db.query(`DELETE FROM startup_change_requests WHERE startup_id IN (${s})`, startupIds);
        await db.query(`DELETE FROM audit_events WHERE entity_id IN (${s})`, startupIds);
        await db.query(`DELETE FROM startups WHERE id IN (${s})`, startupIds); // founders cascade
      }
      if (batchIds.length) await db.query(`DELETE FROM startup_import_batches WHERE id IN (${batchIds.map(() => "?").join(",")})`, batchIds);
      if (memberIds.length) {
        const m = memberIds.map(() => "?").join(",");
        await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m}) OR entity_id IN (${m})`, [...memberIds, ...memberIds]);
        await db.query(`DELETE FROM member_plans WHERE member_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, memberIds);
      }
    });
  });

  test("import requires a consent basis, upserts by name and never duplicates", async () => {
    await assert.rejects(importRecords([rec("Acme")], { sourceLabel: "x", fileName: "f.xlsx", fileSha256: "0".repeat(64), consentBasis: "", rowsRead: 1, skipped: 0 }), /consent/);
    const first = await importRecords([rec("Acme"), rec("Beta", { sector: "Healthcare", city: "Pune", stage: "growth" })], { sourceLabel: "Conquest '25", fileName: "f.xlsx", fileSha256: "1".repeat(64), consentBasis: CONSENT, rowsRead: 2, skipped: 0 });
    batchIds.push(first.batchId);
    assert.deepEqual([first.created, first.updated], [2, 0]);
    const again = await importRecords([rec("Acme", { year: 2026, editions: ["Conquest '26 · Cohort"], city: null, stage: "growth" })], { sourceLabel: "Conquest '26", fileName: "g.xlsx", fileSha256: "2".repeat(64), consentBasis: CONSENT, rowsRead: 1, skipped: 0 });
    batchIds.push(again.batchId);
    assert.deepEqual([again.created, again.updated], [0, 1]);
    const [[row]] = await getDb().query<import("mysql2").RowDataPacket[]>("SELECT slug, city, stage, editions FROM startups WHERE name_key = ?", [`${RUN}acme`]);
    assert.equal(row.city, "Bengaluru", "a newer file with an empty city doesn't blank it");
    assert.equal(row.stage, "growth");
    const editions = typeof row.editions === "string" ? JSON.parse(row.editions) : row.editions;
    assert.deepEqual(editions, ["Conquest '25", "Conquest '25 · Top 100", "Conquest '26 · Cohort"]);
  });

  test("Premium: off by default, on when granted, off again when revoked; admins have staff access", async () => {
    const admin = await member("admin");
    await getDb().execute("INSERT INTO member_roles (id, member_id, role_slug) VALUES (?, ?, 'super_admin')", [randomUUID(), admin]);
    const free = await member("free");
    assert.equal((await getMemberAccess(free)).premium, false);
    assert.deepEqual(await getMemberAccess(admin), { premium: true, reason: "staff", endsAt: null });

    assert.equal((await grantPremium(admin, "nobody@example.test", 12, "")).ok, false, "unknown email");
    assert.equal((await grantPremium(admin, `${RUN}-free@example.test`, 0, "")).ok, false, "bad length");
    assert.ok((await grantPremium(admin, `${RUN}-free@example.test`, 12, "pilot")).ok);
    const access = await getMemberAccess(free);
    assert.ok(access.premium && access.reason === "plan" && access.endsAt);

    const [[plan]] = await getDb().query<import("mysql2").RowDataPacket[]>("SELECT id FROM member_plans WHERE member_id = ?", [free]);
    assert.ok((await revokePremium(admin, plan.id)).ok);
    assert.equal((await getMemberAccess(free)).premium, false);
    assert.equal((await revokePremium(admin, plan.id)).ok, false, "can't revoke twice");
  });

  test("directory: filters work, hidden startups disappear, change requests are one-open-at-a-time", async () => {
    const admin = memberIds[0];
    const viewer = memberIds[1];
    const [[acme]] = await getDb().query<import("mysql2").RowDataPacket[]>("SELECT slug FROM startups WHERE name_key = ?", [`${RUN}acme`]);

    const fin = await listStartups({ q: "Acme builds", sector: "Fintech" });
    assert.ok(fin.cards.some((c) => c.slug === acme.slug));
    assert.ok(!(await listStartups({ sector: "Healthcare", q: "Acme builds" })).cards.some((c) => c.slug === acme.slug));
    assert.ok((await listStartups({ tag: "Conquest '26 · Cohort" })).cards.some((c) => c.slug === acme.slug));
    const profile = await getStartup(acme.slug);
    assert.ok(profile && profile.founders[0].linkedinUrl === "https://linkedin.com/in/asha");
    assert.equal(await getStartup("../../etc/passwd"), null);

    assert.ok((await requestChange(viewer, acme.slug, "remove", "Please remove us")).ok);
    assert.equal((await requestChange(viewer, acme.slug, "remove", "Again")).ok, false, "one open request per member and startup");

    assert.equal((await setStartupVisibility(admin, acme.slug, "hidden", "")).ok, false, "hiding needs a reason");
    assert.ok((await setStartupVisibility(admin, acme.slug, "hidden", "Founder asked")).ok);
    assert.equal(await getStartup(acme.slug), null, "members can't open a hidden profile");
    assert.ok((await getStartup(acme.slug, true))?.status === "hidden", "staff can");
    assert.ok(!(await listStartups({ q: "Acme builds" })).cards.some((c) => c.slug === acme.slug));
    clearFacetCache();
    assert.ok((await getFacets()).total >= 1);
  });
});
