// Runs against the DB_* database (npm run test:db). Skipped when not configured.
// Creates its own members, chapters and events (unique per run) and deletes only those.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2";
import { getDb } from "../db.ts";
import { cleanUp } from "../testing/cleanup.ts";
import { upsertGoogleMember } from "../members.ts";
import { getEventScope, type EventScope } from "./access.ts";
import { validateEventInput, type EventFormValues } from "./input.ts";
import { cancelRegistration, decideRegistration, getGuestList, getRegistrationView, listMyRegistrations, register } from "./registrations-store.ts";
import { changeEventStatus, createEvent, getEventBySlug, getEventForEdit, updateEvent } from "./store.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `rg${randomUUID().slice(0, 8)}`;
const memberIds: string[] = [];
const chapterIds: string[] = [];
let admin: EventScope;
let home: string;

async function member(key: string, status = "active", role?: { slug: string; chapterId: string | null }): Promise<{ id: string; status: string }> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = ? WHERE id = ?", [status, id]);
  if (role) await getDb().execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, ?, ?)", [randomUUID(), id, role.slug, role.chapterId]);
  memberIds.push(id);
  return { id, status };
}

async function chapter(name: string): Promise<string> {
  const id = randomUUID();
  await getDb().execute("INSERT INTO chapters (id, slug, name, city, status) VALUES (?, ?, ?, 'Bengaluru', 'active')", [id, `${RUN}-${name}`, `${name} ${RUN}`]);
  chapterIds.push(id);
  return id;
}

const form = (over: Partial<EventFormValues> = {}): EventFormValues => ({
  chapterId: home, title: `Event ${randomUUID().slice(0, 6)} ${RUN}`, category: "workshop", summary: "A hands-on workshop for founders.", description: "",
  date: "2031-06-01", start: "11:00", end: "13:00", area: "HSR Layout", venueName: "Secret Studio", venueAddress: "9 Hidden Lane", mapsUrl: "",
  addressVisibility: "confirmed", capacity: "2", registrationMode: "open", rsvpUrl: "", visibility: "public", hosts: ["Asha"], questions: [], ...over,
});

async function published(over: Partial<EventFormValues> = {}): Promise<{ id: string; slug: string }> {
  const parsed = validateEventInput(form(over));
  if (!parsed.ok) throw new Error(parsed.message);
  const created = await createEvent(admin, parsed.data);
  if (!created.ok) throw new Error(created.message);
  const pub = await changeEventStatus(admin, created.data.id, "publish");
  if (!pub.ok) throw new Error(pub.message);
  return created.data;
}

async function statusOf(eventId: string, memberId: string): Promise<string | undefined> {
  const [[row]] = await getDb().query<RowDataPacket[]>("SELECT status FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, memberId]);
  return row?.status;
}

describe("event registration (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  before(async () => {
    if (!hasDb) return;
    home = await chapter("home");
    const scope = await getEventScope((await member("admin", "active", { slug: "super_admin", chapterId: null })).id);
    if (!scope) throw new Error("no admin scope");
    admin = scope;
  });

  after(async () => {
    if (!hasDb) return;
    const db = getDb();
    await cleanUp(db, async () => {
      const [events] = await db.query<RowDataPacket[]>("SELECT id FROM events WHERE title LIKE ?", [`%${RUN}%`]);
      const ids = events.map((e) => e.id as string);
      if (ids.length) {
        const s = ids.map(() => "?").join(",");
        await db.query(`DELETE FROM audit_events WHERE entity_id IN (${s})`, ids);
        await db.query(`DELETE FROM events WHERE id IN (${s})`, ids); // hosts, questions, registrations cascade
      }
      if (memberIds.length) {
        const m = memberIds.map(() => "?").join(",");
        await db.query(`DELETE FROM consent_log WHERE member_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, memberIds);
        await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, memberIds);
      }
      if (chapterIds.length) await db.query(`DELETE FROM chapters WHERE id IN (${chapterIds.map(() => "?").join(",")})`, chapterIds);
    });
  });

  test("five people racing for two seats: exactly two confirmed, three queued in order", async () => {
    const ev = await published();
    const people = await Promise.all([1, 2, 3, 4, 5].map((n) => member(`race${n}`)));
    const results = await Promise.all(people.map((p) => register(p, ev.id, {})));
    assert.ok(results.every((r) => r.ok));
    const statuses = results.map((r) => (r.ok ? r.data.status : "x"));
    assert.equal(statuses.filter((s) => s === "confirmed").length, 2);
    assert.equal(statuses.filter((s) => s === "waitlisted").length, 3);

    const again = await register(people[0], ev.id, {});
    assert.ok(again.ok && again.data.already, "registering twice keeps the same place");

    const waiting = people.filter((_, i) => statuses[i] === "waitlisted");
    const positions = await Promise.all(waiting.map(async (p) => (await getRegistrationView(ev.id, 2, p.id)).mine?.waitlistPosition));
    assert.deepEqual([...positions].sort(), [1, 2, 3]);

    // A confirmed guest cancels: number one on the waitlist gets the seat.
    const leaver = people[statuses.indexOf("confirmed")];
    const first = waiting[positions.indexOf(1)];
    assert.ok((await cancelRegistration(leaver.id, ev.id)).ok);
    assert.equal(await statusOf(ev.id, first.id), "confirmed");
    assert.equal((await cancelRegistration(leaver.id, ev.id)).ok, false, "can't cancel twice");

    // Coming back after cancelling puts you at the back of the line.
    const back = await register(leaver, ev.id, {});
    assert.ok(back.ok && back.data.status === "waitlisted");
    assert.equal((await getRegistrationView(ev.id, 2, leaver.id)).mine?.waitlistPosition, 3);
  });

  test("capacity: can't drop below confirmed guests; raising it moves people up", async () => {
    const ev = await published({ capacity: "1" });
    const [a, b, c] = await Promise.all(["capA", "capB", "capC"].map((k) => member(k)));
    for (const p of [a, b, c]) await register(p, ev.id, {});
    const loaded = await getEventForEdit(admin, ev.id);
    assert.ok(loaded);
    if (!loaded) return;
    const tooSmall = validateEventInput({ ...loaded.values, capacity: "0" });
    assert.equal(tooSmall.ok, false);
    const bigger = validateEventInput({ ...loaded.values, capacity: "3" });
    assert.ok(bigger.ok);
    if (!bigger.ok) return;
    assert.ok((await updateEvent(admin, ev.id, bigger.data, loaded.sequence)).ok);
    assert.deepEqual([await statusOf(ev.id, a.id), await statusOf(ev.id, b.id), await statusOf(ev.id, c.id)], ["confirmed", "confirmed", "confirmed"]);
    const reload = await getEventForEdit(admin, ev.id);
    const smaller = validateEventInput({ ...reload!.values, capacity: "2" });
    assert.ok(smaller.ok);
    if (!smaller.ok) return;
    const refused = await updateEvent(admin, ev.id, smaller.data, reload!.sequence);
    assert.ok(!refused.ok && /3 guests are already confirmed/.test(refused.message));
    assert.equal((await changeEventStatus(admin, ev.id, "unpublish")).ok, false, "can't hide an event people registered for");
  });

  test("approval events: pending until decided; declined can't re-register; removing a guest frees the seat", async () => {
    const ev = await published({ registrationMode: "approval", capacity: "1" });
    const [p1, p2, p3] = await Promise.all(["ap1", "ap2", "ap3"].map((k) => member(k)));
    for (const p of [p1, p2, p3]) {
      const r = await register(p, ev.id, {});
      assert.ok(r.ok && r.data.status === "pending");
    }
    const list = await getGuestList(admin, ev.id);
    const regOf = (id: string) => list!.guests.find((g) => g.email === `${RUN}-${id}@example.test`)!.id;
    const decide = (key: string, d: "approve" | "decline") => decideRegistration(admin, ev.id, regOf(key), d);

    assert.ok((await decide("ap1", "approve")).ok);
    const second = await decide("ap2", "approve");
    assert.ok(second.ok && second.data.status === "waitlisted", "approved when full means waitlisted");
    assert.ok((await decide("ap3", "decline")).ok);
    assert.equal((await decide("ap3", "approve")).ok, false, "a declined request can't be approved later");
    const retry = await register(p3, ev.id, {});
    assert.ok(!retry.ok && /couldn't offer you a place/.test(retry.message));

    assert.ok((await decide("ap1", "decline")).ok, "remove the confirmed guest");
    assert.equal(await statusOf(ev.id, p2.id), "confirmed", "the waitlisted guest moves up");
  });

  test("required answers, members-only, chapter limits and the venue reveal", async () => {
    const ev = await published({ questions: [{ id: "", label: "What are you building?", kind: "short", options: [], required: true }] });
    const guest = await member("answers");
    const missing = await register(guest, ev.id, {});
    assert.ok(!missing.ok && /What are you building/.test(missing.message));
    const questionId = (await getRegistrationView(ev.id, 2, null)).questions[0].id;
    assert.ok((await register(guest, ev.id, { [questionId]: "Payroll", junk: "x" })).ok);
    const stored = (await getGuestList(admin, ev.id))!.guests.find((g) => g.email.startsWith(`${RUN}-answers`))!;
    assert.deepEqual(stored.answers, { [questionId]: "Payroll" });

    const visitor = await getEventBySlug(ev.slug, { isMember: true, scope: null, member: { id: (await member("visitor")).id, status: "active" } });
    assert.ok(visitor.kind === "ok" && visitor.event.address === null, "no address before confirming");
    const confirmed = await getEventBySlug(ev.slug, { isMember: true, scope: null, member: guest });
    assert.ok(confirmed.kind === "ok" && confirmed.event.address === "9 Hidden Lane", "confirmed guests see the venue");
    assert.ok((await listMyRegistrations(guest.id)).some((r) => r.slug === ev.slug && r.status === "confirmed"));

    const membersOnly = await published({ visibility: "members" });
    const applicant = await member("applicant", "application");
    assert.equal((await register(applicant, membersOnly.id, {})).ok, false);

    const other = await chapter("other");
    const outsider = await getEventScope((await member("outsider", "active", { slug: "organizer", chapterId: other })).id);
    assert.equal(await getGuestList(outsider!, ev.id), null, "organizers of another chapter can't see the guest list");
    assert.equal((await decideRegistration(outsider!, ev.id, stored.id, "decline")).ok, false);

    const [consents] = await getDb().query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM consent_log WHERE member_id = ? AND purpose = 'event_registration'", [guest.id]);
    assert.equal(Number(consents[0].n), 1, "registering records consent to share details with organizers");
  });

  test("answered questions keep their meaning across edits, and a second save keeps the ids", async () => {
    const ev = await published({ capacity: "", questions: [{ id: "", label: "Stage", kind: "choice", options: ["Idea", "Revenue"], required: true }] });
    const loaded = await getEventForEdit(admin, ev.id);
    const q = loaded!.values.questions![0];
    const guest = await member("qa");
    assert.ok((await register(guest, ev.id, { [q.id!]: "Revenue" })).ok);
    const save = async (questions: EventFormValues["questions"]) => {
      const now = await getEventForEdit(admin, ev.id);
      const parsed = validateEventInput({ ...now!.values, questions });
      if (!parsed.ok) throw new Error(parsed.message);
      return updateEvent(admin, ev.id, parsed.data, now!.sequence);
    };
    assert.equal((await save([{ ...q, kind: "short", options: [] }])).ok, false, "type can't change once answered");
    assert.equal((await save([{ ...q, options: ["Idea", "Seed"] }])).ok, false, "an answered choice can't be removed or renamed");
    assert.equal((await save([])).ok, false, "an answered question can't be deleted");
    const relabelled = await save([{ ...q, label: "Your stage", options: ["Idea", "Revenue", "Scaling"] }]);
    assert.ok(relabelled.ok && relabelled.data.questions[0].id === q.id, "label edits and new choices keep the same id");
    const again = await save(relabelled.ok ? relabelled.data.questions : []);
    assert.ok(again.ok);
    const answers = (await getGuestList(admin, ev.id))!.guests[0].answers;
    assert.equal(answers[q.id!], "Revenue", "the guest's answer still matches after two saves");
  });

  test("sign-ups for different events at the same moment don't deadlock", async () => {
    const events = await Promise.all([1, 2, 3, 4].map(() => published({ capacity: "" })));
    const people = await Promise.all([1, 2, 3, 4].map((n) => member(`multi${n}`)));
    const results = await Promise.all(events.flatMap((ev) => people.map((p) => register(p, ev.id, {}))));
    assert.ok(results.every((r) => r.ok && r.data.status === "confirmed"));
  });

  test("after the start: no cancelling, no waitlist moves; closed registration can't approve", async () => {
    const ev = await published({ capacity: "1" });
    const [a, b] = await Promise.all(["lateA", "lateB"].map((k) => member(k)));
    await register(a, ev.id, {});
    await register(b, ev.id, {});
    const later = new Date("2031-06-01T06:00:00Z"); // 11:30 IST, after the 11:00 start
    assert.equal((await cancelRegistration(a.id, ev.id, later)).ok, false);
    const reg = (await getGuestList(admin, ev.id))!.guests.find((g) => g.status === "confirmed")!;
    assert.ok((await decideRegistration(admin, ev.id, reg.id, "decline", later)).ok, "organizers can still remove someone");
    assert.equal(await statusOf(ev.id, b.id), "waitlisted", "nobody is pulled in after the start");

    const approval = await published({ registrationMode: "approval" });
    const asker = await member("asker");
    await register(asker, approval.id, {});
    const now = await getEventForEdit(admin, approval.id);
    const closed = validateEventInput({ ...now!.values, registrationMode: "closed" });
    assert.ok(closed.ok && (await updateEvent(admin, approval.id, closed.data, now!.sequence)).ok);
    const pendingReg = (await getGuestList(admin, approval.id))!.guests[0];
    assert.equal((await decideRegistration(admin, approval.id, pendingReg.id, "approve")).ok, false);
    assert.ok((await decideRegistration(admin, approval.id, pendingReg.id, "decline")).ok);
  });

  test("no registering for drafts, cancelled or past events", async () => {
    const draftParsed = validateEventInput(form());
    const draft = draftParsed.ok ? await createEvent(admin, draftParsed.data) : null;
    assert.ok(draft?.ok);
    const someone = await member("late");
    if (draft?.ok) assert.equal((await register(someone, draft.data.id, {})).ok, false);
    const cancelled = await published();
    await changeEventStatus(admin, cancelled.id, "cancel");
    assert.equal((await register(someone, cancelled.id, {})).ok, false);
    const future = await published();
    assert.equal((await register(someone, future.id, {}, new Date("2031-06-02T00:00:00Z"))).ok, false, "after the start time");
  });
});
