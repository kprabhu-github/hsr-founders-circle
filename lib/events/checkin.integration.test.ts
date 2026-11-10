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
import { addWalkIn, findTicketEvent, getDoorList, scanTicket, setCheckedIn } from "./checkin-store.ts";
import { validateEventInput, type EventFormValues } from "./input.ts";
import { cancelRegistration, decideRegistration, getGuestList, getRegistrationView, register } from "./registrations-store.ts";
import { changeEventStatus, createEvent } from "./store.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `ci${randomUUID().slice(0, 8)}`;
const memberIds: string[] = [];
const chapterIds: string[] = [];
let organizer: EventScope;
let home: string;

/** An event starting `minutes` from now (IST date and time), so it's inside the check-in window. */
function startingIn(minutes: number): { date: string; start: string } {
  const t = new Date(Date.now() + 330 * 60_000 + minutes * 60_000).toISOString();
  return { date: t.slice(0, 10), start: t.slice(11, 16) };
}

async function chapter(name: string): Promise<string> {
  const id = randomUUID();
  await getDb().execute("INSERT INTO chapters (id, slug, name, city, status) VALUES (?, ?, ?, 'Bengaluru', 'active')", [id, `${RUN}-${name}`, `${name} ${RUN}`]);
  chapterIds.push(id);
  return id;
}

async function member(key: string, role?: { slug: string; chapterId: string }): Promise<{ id: string; status: string }> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [id]);
  if (role) await getDb().execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, ?, ?)", [randomUUID(), id, role.slug, role.chapterId]);
  memberIds.push(id);
  return { id, status: "active" };
}

async function published(over: Partial<EventFormValues> = {}): Promise<{ id: string; slug: string }> {
  const when = startingIn(60);
  const parsed = validateEventInput({
    chapterId: home, title: `Door ${randomUUID().slice(0, 6)} ${RUN}`, category: "after-hours", summary: "An evening to test the door.", description: "",
    date: when.date, start: when.start, end: "", area: "HSR Layout", venueName: "", venueAddress: "", mapsUrl: "", addressVisibility: "confirmed",
    capacity: "2", registrationMode: "open", rsvpUrl: "", visibility: "public", hosts: [], questions: [], ...over,
  });
  if (!parsed.ok) throw new Error(parsed.message);
  const created = await createEvent(organizer, parsed.data);
  if (!created.ok) throw new Error(created.message);
  await changeEventStatus(organizer, created.data.id, "publish");
  return created.data;
}

async function ticketOf(eventId: string, memberId: string): Promise<string> {
  const [[row]] = await getDb().query<RowDataPacket[]>("SELECT ticket_code FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, memberId]);
  return row.ticket_code;
}

describe("event check-in (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  before(async () => {
    if (!hasDb) return;
    home = await chapter("home");
    organizer = (await getEventScope((await member("org", { slug: "organizer", chapterId: home })).id))!;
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
        await db.query(`DELETE FROM events WHERE id IN (${s})`, ids);
      }
      const m = memberIds.map(() => "?").join(",");
      await db.query(`DELETE FROM consent_log WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, memberIds);
      await db.query(`DELETE FROM chapters WHERE id IN (${chapterIds.map(() => "?").join(",")})`, chapterIds);
    });
  });

  test("scanning: in once, then 'already'; waitlist, other events, junk and other chapters are refused", async () => {
    const ev = await published();
    const [a, b, c] = await Promise.all(["a", "b", "c"].map((k) => member(k)));
    for (const p of [a, b, c]) await register(p, ev.id, {});
    const ticketA = await ticketOf(ev.id, a.id);

    const first = await scanTicket(organizer, ev.id, `https://foundercircle.org.in/checkin/${ticketA}`);
    assert.ok(first.ok && first.data.kind === "checked_in");
    const again = await scanTicket(organizer, ev.id, ticketA.toLowerCase());
    assert.ok(again.ok && again.data.kind === "already");

    const waiting = await scanTicket(organizer, ev.id, await ticketOf(ev.id, c.id));
    assert.ok(waiting.ok && waiting.data.kind === "not_confirmed" && waiting.data.status === "waitlisted");

    const other = await published();
    const d = await member("d");
    await register(d, other.id, {});
    const wrong = await scanTicket(organizer, ev.id, await ticketOf(other.id, d.id));
    assert.ok(wrong.ok && wrong.data.kind === "wrong_event" && wrong.data.otherTitle?.startsWith("Door"));

    const missing = await scanTicket(organizer, ev.id, "ZZZZZZZZZZ");
    assert.ok(missing.ok && missing.data.kind === "not_found");
    const junk = await scanTicket(organizer, ev.id, "hello");
    assert.ok(junk.ok && junk.data.kind === "invalid");

    const elsewhere = await chapter("else");
    const outsider = (await getEventScope((await member("outsider", { slug: "organizer", chapterId: elsewhere })).id))!;
    const refused = await scanTicket(outsider, ev.id, await ticketOf(ev.id, b.id));
    assert.equal(refused.ok, false);
    assert.equal(await getDoorList(outsider, ev.id), null);
    assert.equal(await findTicketEvent(outsider, ticketA), null, "the camera-app link reveals nothing to other chapters");
    assert.equal((await findTicketEvent(organizer, ticketA))?.eventId, ev.id);

    // Undo and redo from the list.
    const regA = (await getGuestList(organizer, ev.id))!.guests.find((g) => g.email.startsWith(`${RUN}-a@`))!;
    assert.ok((await setCheckedIn(organizer, ev.id, regA.id, false)).ok);
    assert.equal((await getGuestList(organizer, ev.id))!.guests.find((g) => g.id === regA.id)!.checkedInAt, null);
    assert.ok((await setCheckedIn(organizer, ev.id, regA.id, true)).ok);
    const regC = (await getGuestList(organizer, ev.id))!.guests.find((g) => g.email.startsWith(`${RUN}-c@`))!;
    assert.equal((await setCheckedIn(organizer, ev.id, regC.id, true)).ok, false, "waitlisted guests can't be checked in from the list");
  });

  test("the door is shut outside the window and for cancelled events", async () => {
    const later = await published({ date: "2031-08-01", start: "18:00" });
    const g = await member("early");
    await register(g, later.id, {});
    const early = await scanTicket(organizer, later.id, await ticketOf(later.id, g.id));
    assert.ok(early.ok && early.data.kind === "closed");

    const soon = await published();
    const h = await member("cancelled");
    await register(h, soon.id, {});
    await changeEventStatus(organizer, soon.id, "cancel");
    const closed = await scanTicket(organizer, soon.id, await ticketOf(soon.id, h.id));
    assert.ok(closed.ok && closed.data.kind === "closed");
  });

  test("walk-ins: members only, a seat must be free, declined people need a second look", async () => {
    const ev = await published({ capacity: "2" });
    const [booked, walker, extra, refused] = await Promise.all(["booked", "walker", "extra", "refused"].map((k) => member(k)));
    await register(booked, ev.id, {});

    const noAccount = await addWalkIn(organizer, ev.id, "nobody@example.test");
    assert.ok(!noAccount.ok && /sign in with Google/.test(noAccount.message));
    assert.equal((await addWalkIn(organizer, ev.id, "not-an-email")).ok, false);

    const known = await addWalkIn(organizer, ev.id, `${RUN}-booked@example.test`);
    assert.ok(known.ok, "a registered guest at the door is simply checked in");
    const walkedIn = await addWalkIn(organizer, ev.id, `  ${RUN}-WALKER@example.test `);
    assert.ok(walkedIn.ok);
    const door = (await getDoorList(organizer, ev.id))!;
    const w = door.guests.find((g) => g.email === `${RUN}-walker@example.test`)!;
    assert.ok(w.walkIn && w.checkedInAt, "confirmed, checked in and marked as a walk-in");
    assert.equal(door.guests.filter((g) => g.checkedInAt).length, 2);

    const full = await addWalkIn(organizer, ev.id, `${RUN}-extra@example.test`);
    assert.ok(!full.ok && /full/.test(full.message));
    void extra;

    const approval = await published({ registrationMode: "approval", capacity: "" });
    await register(refused, approval.id, {});
    const reg = (await getGuestList(organizer, approval.id))!.guests[0];
    await decideRegistration(organizer, approval.id, reg.id, "decline");
    const declined = await addWalkIn(organizer, approval.id, `${RUN}-refused@example.test`);
    assert.ok(!declined.ok && /declined/.test(declined.message));
  });

  test("a check-in goes with the place: cancelling clears it, and coming back starts fresh", async () => {
    const ev = await published({ capacity: "" });
    const early = await member("earlybird");
    await register(early, ev.id, {});
    const ticket = await ticketOf(ev.id, early.id);
    assert.ok((await scanTicket(organizer, ev.id, ticket)).ok);
    assert.ok((await cancelRegistration(early.id, ev.id)).ok, "the event hasn't started, so they can still cancel");
    const after = (await getGuestList(organizer, ev.id))!.guests.find((g) => g.email.startsWith(`${RUN}-earlybird@`))!;
    assert.equal(after.checkedInAt, null);
    assert.equal((await getDoorList(organizer, ev.id))!.guests.length, 0);
    await register(early, ev.id, {});
    const again = await scanTicket(organizer, ev.id, ticket);
    assert.ok(again.ok && again.data.kind === "checked_in", "a fresh check-in, not 'already'");
  });

  test("members-only walk-ins need an active member; closed accounts can't be scanned in", async () => {
    const ev = await published({ visibility: "members", capacity: "" });
    const applicant = await member("applicant");
    await getDb().execute("UPDATE member_accounts SET status = 'application' WHERE id = ?", [applicant.id]);
    const refused = await addWalkIn(organizer, ev.id, `${RUN}-applicant@example.test`);
    assert.ok(!refused.ok && /active members/.test(refused.message));

    const pub = await published({ capacity: "" });
    const gone = await member("gone");
    await register(gone, pub.id, {});
    await getDb().execute("UPDATE member_accounts SET status = 'suspended' WHERE id = ?", [gone.id]);
    const scan = await scanTicket(organizer, pub.id, await ticketOf(pub.id, gone.id));
    assert.ok(scan.ok && scan.data.kind === "closed");
    assert.equal((await getDoorList(organizer, pub.id))!.status, "published");
  });

  test("guests see their own ticket only once confirmed", async () => {
    const ev = await published({ capacity: "1" });
    const [first, second] = await Promise.all([member("t1"), member("t2")]);
    await register(first, ev.id, {});
    await register(second, ev.id, {});
    const mine = (await getRegistrationView(ev.id, 1, first.id)).mine;
    assert.ok(mine?.ticketCode && mine.ticketCode.length === 10);
    assert.equal((await getRegistrationView(ev.id, 1, second.id)).mine?.ticketCode, null, "no ticket while on the waitlist");
    assert.equal((await getRegistrationView(ev.id, 1, null)).mine, null);
  });
});
