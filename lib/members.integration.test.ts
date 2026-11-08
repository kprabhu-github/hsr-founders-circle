// Runs against a real MySQL/MariaDB (the DB_* settings in .env.local).
// npm run test:db   — skipped automatically when DB settings are missing.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db.ts";
import { findMemberById, isSuperAdmin, normalizeEmail, sanitizeAvatarUrl, upsertGoogleMember } from "./members.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `test-${randomUUID()}`;
const createdIds: string[] = [];

async function cleanup() {
  if (createdIds.length === 0) return;
  const db = getDb();
  const marks = createdIds.map(() => "?").join(",");
  await db.query(`DELETE FROM member_roles WHERE member_id IN (${marks})`, createdIds);
  await db.query(`DELETE FROM member_accounts WHERE id IN (${marks})`, createdIds);
}

describe("members (pure helpers)", () => {
  test("normalizes emails", () => {
    assert.equal(normalizeEmail("  Alice@Example.COM "), "alice@example.com");
  });
  test("accepts only https avatars", () => {
    assert.equal(sanitizeAvatarUrl("https://lh3.googleusercontent.com/a.png"), "https://lh3.googleusercontent.com/a.png");
    assert.equal(sanitizeAvatarUrl("http://example.com/a.png"), null);
    assert.equal(sanitizeAvatarUrl("javascript:alert(1)"), null);
    assert.equal(sanitizeAvatarUrl("not a url"), null);
    assert.equal(sanitizeAvatarUrl(`https://x.com/${"a".repeat(2100)}`), null);
  });
});

describe("members (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  after(async () => {
    await cleanup();
    await getDb().end();
  });

  test("first Google sign-in creates an 'application' member", async () => {
    const id = await upsertGoogleMember({ sub: `${RUN}-a`, email: " New.Founder@Example.com ", name: "New Founder", picture: "https://x.example/a.png" });
    createdIds.push(id);
    const member = await findMemberById(id);
    assert.ok(member);
    assert.equal(member.email, "new.founder@example.com");
    assert.equal(member.fullName, "New Founder");
    assert.equal(member.status, "application");
    assert.equal(await isSuperAdmin(id), false);
  });

  test("repeat sign-in keeps the same member, refreshes email, keeps edited name and status", async () => {
    const id = await upsertGoogleMember({ sub: `${RUN}-b`, email: "b@example.com", name: "Original Name" });
    createdIds.push(id);
    await getDb().execute("UPDATE member_accounts SET full_name = 'Edited Name', status = 'active' WHERE id = ?", [id]);

    const again = await upsertGoogleMember({ sub: `${RUN}-b`, email: "B.New@example.com", name: "Google Name" });
    assert.equal(again, id);
    const member = await findMemberById(id);
    assert.equal(member?.email, "b.new@example.com");
    assert.equal(member?.fullName, "Edited Name");
    assert.equal(member?.status, "active");
  });

  test("two Google accounts with the same email stay separate members", async () => {
    const one = await upsertGoogleMember({ sub: `${RUN}-c1`, email: "shared@example.com" });
    const two = await upsertGoogleMember({ sub: `${RUN}-c2`, email: "shared@example.com" });
    createdIds.push(one, two);
    assert.notEqual(one, two);
  });

  test("super admin role: active grant counts, revoked does not, duplicates rejected", async () => {
    const id = await upsertGoogleMember({ sub: `${RUN}-d`, email: "admin@example.com" });
    createdIds.push(id);
    const db = getDb();
    await db.execute("INSERT INTO member_roles (id, member_id, role_slug) VALUES (?, ?, 'super_admin')", [randomUUID(), id]);
    assert.equal(await isSuperAdmin(id), true);

    await assert.rejects(
      db.execute("INSERT INTO member_roles (id, member_id, role_slug) VALUES (?, ?, 'super_admin')", [randomUUID(), id]),
      /Duplicate entry/,
    );

    await db.execute("UPDATE member_roles SET revoked_at = UTC_TIMESTAMP() WHERE member_id = ?", [id]);
    assert.equal(await isSuperAdmin(id), false);
  });

  test("super admin cannot be scoped to a chapter", async () => {
    const id = await upsertGoogleMember({ sub: `${RUN}-e`, email: "scoped@example.com" });
    createdIds.push(id);
    const [chapters] = await getDb().query<RowDataPacket[]>("SELECT id FROM chapters LIMIT 1");
    await assert.rejects(
      getDb().execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, 'super_admin', ?)", [
        randomUUID(),
        id,
        chapters[0].id,
      ]),
      /CONSTRAINT|constraint|check/i,
    );
  });

  test("unknown member id returns null", async () => {
    assert.equal(await findMemberById(randomUUID()), null);
  });
});
