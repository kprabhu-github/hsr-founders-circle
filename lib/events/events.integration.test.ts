// Runs against the DB_* database (npm run test:db). Skipped when not configured.
// Creates its own members, chapter and events (unique per run) and deletes only those.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2";
import { getDb } from "../db.ts";
import { cleanUp } from "../testing/cleanup.ts";
import { upsertGoogleMember } from "../members.ts";
import { getEventScope } from "./access.ts";
import { validateEventInput, type EventFormValues } from "./input.ts";
import { changeEventStatus, createEvent, getEventBySlug, getEventForEdit, listChaptersForScope, listEventsForScope, listPublicEvents as listFrom, updateEvent } from "./store.ts";

const listPublicEvents = (viewer: Parameters<typeof listFrom>[0]) => listFrom(viewer, "2000-01-01");

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `ev${randomUUID().slice(0, 8)}`;
const memberIds: string[] = [];
const chapterIds: string[] = [];

async function member(key: string, role?: { slug: string; chapterId: string | null }): Promise<string> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [id]);
  if (role) await getDb().execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, ?, ?)", [randomUUID(), id, role.slug, role.chapterId]);
  memberIds.push(id);
  return id;
}

async function chapter(name: string): Promise<string> {
  const id = randomUUID();
  await getDb().execute("INSERT INTO chapters (id, slug, name, city, state, status) VALUES (?, ?, ?, 'Bengaluru', 'Karnataka', 'active')", [id, `${RUN}-${name}`, `${name} ${RUN}`]);
  chapterIds.push(id);
  return id;
}

const form = (chapterId: string, over: Partial<EventFormValues> = {}): EventFormValues => ({
  chapterId, title: `Breakfast ${RUN}`, category: "breakfast", summary: "A small breakfast for founders.", description: "",
  date: "2031-05-10", start: "08:30", end: "10:00", area: "HSR Layout", venueName: "Cafe", venueAddress: "1 Main Road", mapsUrl: "",
  addressVisibility: "confirmed", capacity: "20", registrationMode: "closed", rsvpUrl: "", visibility: "public", hosts: ["Asha"], ...over,
});

function input(values: EventFormValues) {
  const r = validateEventInput(values);
  if (!r.ok) throw new Error(r.message);
  return r.data;
}

describe("events (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  after(async () => {
    const db = getDb();
    await cleanUp(db, async () => {
      const [events] = await db.query<RowDataPacket[]>("SELECT id FROM events WHERE slug LIKE ?", [`%${RUN}%`]);
      const ids = events.map((e) => e.id as string);
      if (ids.length) {
        const s = ids.map(() => "?").join(",");
        await db.query(`DELETE FROM audit_events WHERE entity_id IN (${s})`, ids);
        await db.query(`DELETE FROM events WHERE id IN (${s})`, ids); // hosts cascade
      }
      if (memberIds.length) {
        const m = memberIds.map(() => "?").join(",");
        await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, memberIds);
      }
      if (chapterIds.length) await db.query(`DELETE FROM chapters WHERE id IN (${chapterIds.map(() => "?").join(",")})`, chapterIds);
    });
  });

  test("organizers manage only their own chapter; ordinary members get no scope", async () => {
    const north = await chapter("north");
    const south = await chapter("south");
    const organizer = await getEventScope(await member("org", { slug: "organizer", chapterId: north }));
    const plain = await getEventScope(await member("plain"));
    assert.equal(plain, null);
    assert.ok(organizer && !organizer.global);
    if (!organizer) return;
    assert.deepEqual((await listChaptersForScope(organizer)).map((c) => c.id), [north]);

    const elsewhere = await createEvent(organizer, input(form(south)));
    assert.equal(elsewhere.ok, false);
    const networkWide = await createEvent(organizer, input(form("")));
    assert.equal(networkWide.ok, false, "a chapter organizer can't create a network-wide event");

    const created = await createEvent(organizer, input(form(north)));
    assert.ok(created.ok);
    if (!created.ok) return;
    const moved = await updateEvent(organizer, created.data.id, input(form(south)), 0);
    assert.equal(moved.ok, false, "can't move an event into another chapter");
    assert.equal((await listEventsForScope(organizer)).filter((e) => e.id === created.data.id).length, 1);
  });

  test("drafts stay private until published; cancelled events stay listed and locked", async () => {
    const home = await chapter("home");
    const scope = await getEventScope(await member("lead", { slug: "chapter_admin", chapterId: home }));
    assert.ok(scope);
    if (!scope) return;
    const visitor = { isMember: false, scope: null };
    const created = await createEvent(scope, input(form(home, { title: `Hot Seat ${RUN}`, category: "hot-seat" })));
    assert.ok(created.ok);
    if (!created.ok) return;
    const { id, slug } = created.data;

    assert.equal((await getEventBySlug(slug, visitor)).kind, "not_found");
    assert.equal((await getEventBySlug(slug, { isMember: true, scope })).kind, "ok", "organizers can preview drafts");
    assert.ok(!(await listPublicEvents(visitor)).some((e) => e.id === id));

    assert.ok((await changeEventStatus(scope, id, "publish")).ok);
    assert.equal((await changeEventStatus(scope, id, "publish")).ok, false, "can't publish twice");
    const seen = await getEventBySlug(slug, visitor);
    assert.equal(seen.kind, "ok");
    if (seen.kind === "ok") {
      assert.equal(seen.event.address, null, "the address stays with confirmed guests");
      assert.deepEqual(seen.event.hosts, ["Asha"]);
    }

    const loaded = await getEventForEdit(scope, id);
    const before = loaded?.values.title;
    assert.equal((await updateEvent(scope, id, input(form(home)), (loaded?.sequence ?? 0) - 1)).ok, false, "a stale editor can't overwrite newer changes");
    assert.ok((await updateEvent(scope, id, input(form(home, { title: `Hot Seat renamed ${RUN}` })), loaded?.sequence ?? -1)).ok);
    const after1 = await getEventBySlug(slug, visitor);
    assert.ok(after1.kind === "ok" && after1.event.title !== before && after1.event.sequence >= 2, "edits bump the calendar sequence; the slug stays");

    assert.ok((await changeEventStatus(scope, id, "cancel")).ok);
    assert.ok((await listPublicEvents(visitor)).some((e) => e.id === id && e.cancelled));
    assert.equal((await updateEvent(scope, id, input(form(home)), (await getEventForEdit(scope, id))?.sequence ?? 0)).ok, false, "cancelled events are locked");

    const [audits] = await getDb().query<RowDataPacket[]>("SELECT action FROM audit_events WHERE entity_id = ? ORDER BY created_at, action", [id]);
    for (const action of ["event.created", "event.published", "event.updated", "event.cancelled"]) assert.ok(audits.some((a) => a.action === action), action);
  });

  test("members-only events need an active member; the same title and date get a new slug", async () => {
    const home = await chapter("members");
    const scope = await getEventScope(await member("admin", { slug: "super_admin", chapterId: null }));
    assert.ok(scope?.global);
    if (!scope) return;
    const members = { title: `Members dinner ${RUN}`, visibility: "members" } as const;
    const a = await createEvent(scope, input(form(home, members)));
    const b = await createEvent(scope, input(form(home, members)));
    assert.ok(a.ok && b.ok);
    if (!a.ok || !b.ok) return;
    assert.equal(b.data.slug, `${a.data.slug}-2`);
    const closed = await chapter("closed");
    await getDb().execute("UPDATE chapters SET status = 'archived' WHERE id = ?", [closed]);
    assert.equal((await createEvent(scope, input(form(closed, { title: `Archived ${RUN}` })))).ok, false, "archived chapters can't get new events");
    assert.equal((await createEvent(scope, input(form(randomUUID(), { title: `Ghost ${RUN}` })))).ok, false, "unknown chapters are refused, not a crash");
    assert.ok((await changeEventStatus(scope, a.data.id, "publish")).ok);

    assert.equal((await getEventBySlug(a.data.slug, { isMember: false, scope: null })).kind, "members_only");
    assert.equal((await getEventBySlug(a.data.slug, { isMember: true, scope: null })).kind, "ok");
    assert.ok(!(await listPublicEvents({ isMember: false, scope: null })).some((e) => e.id === a.data.id));
    assert.ok((await listPublicEvents({ isMember: true, scope: null })).some((e) => e.id === a.data.id));
  });
});
