// Runs against the DB_* database (npm run test:db). Skipped when not configured.
// Email is "configured" with a fake key here, and nothing reaches Resend: sending uses a fake fetch.
process.env.RESEND_API_KEY = "re_test_not_real";
process.env.EMAIL_FROM = "Founder Circle <events@example.test>";
process.env.EMAIL_TOKEN_SECRET = "integration-test-secret";

import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2";
import { getDb } from "../db.ts";
import { cleanUp } from "../testing/cleanup.ts";
import { upsertGoogleMember } from "../members.ts";
import { getEventScope, type EventScope } from "../events/access.ts";
import { validateEventInput, type EventFormValues } from "../events/input.ts";
import { cancelRegistration, getGuestList, register } from "../events/registrations-store.ts";
import { changeEventStatus, createEvent, getEventForEdit, updateEvent } from "../events/store.ts";
import { approveAndSend, discardAnnouncement, draftAnnouncement } from "./announcements.ts";
import { processOutbox } from "./outbox.ts";
import { queueReminders, setReminderPreference, stopUpdates } from "./reminders.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `em${randomUUID().slice(0, 8)}`;
const memberIds: string[] = [];
const chapterIds: string[] = [];
let lead: EventScope;
let second: EventScope;
let home: string;

async function member(key: string, role?: string): Promise<{ id: string; status: string }> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [id]);
  if (role) await getDb().execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, ?, ?)", [randomUUID(), id, role, home]);
  memberIds.push(id);
  return { id, status: "active" };
}

/** IST date `days` from now, so reminder windows can be tested against the real clock. */
function istDate(daysAhead: number): string {
  return new Date(Date.now() + 330 * 60_000 + daysAhead * 86_400_000).toISOString().slice(0, 10);
}

const form = (over: Partial<EventFormValues> = {}): EventFormValues => ({
  chapterId: home, title: `Mail ${randomUUID().slice(0, 6)} ${RUN}`, category: "breakfast", summary: "A breakfast to test emails.", description: "",
  date: "2031-07-01", start: "08:30", end: "10:00", area: "HSR Layout", venueName: "Quiet Cafe", venueAddress: "4 Lane", mapsUrl: "",
  addressVisibility: "confirmed", capacity: "1", registrationMode: "open", rsvpUrl: "", visibility: "public", hosts: [], questions: [], ...over,
});

async function published(over: Partial<EventFormValues> = {}): Promise<{ id: string; slug: string }> {
  const parsed = validateEventInput(form(over));
  if (!parsed.ok) throw new Error(parsed.message);
  const created = await createEvent(lead, parsed.data);
  if (!created.ok) throw new Error(created.message);
  await changeEventStatus(lead, created.data.id, "publish");
  return created.data;
}

async function outbox(eventId: string): Promise<RowDataPacket[]> {
  const [list] = await getDb().query<RowDataPacket[]>("SELECT * FROM email_outbox WHERE event_id = ? ORDER BY created_at, template", [eventId]);
  return list;
}

const templatesFor = async (eventId: string, memberId: string) => (await outbox(eventId)).filter((m) => m.member_id === memberId).map((m) => m.template);

describe("event email (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  before(async () => {
    if (!hasDb) return;
    home = randomUUID();
    await getDb().execute("INSERT INTO chapters (id, slug, name, city, status) VALUES (?, ?, ?, 'Bengaluru', 'active')", [home, `${RUN}-home`, `Home ${RUN}`]);
    chapterIds.push(home);
    lead = (await getEventScope((await member("lead", "organizer")).id))!;
    second = (await getEventScope((await member("second", "organizer")).id))!;
  });

  after(async () => {
    if (!hasDb) return;
    const db = getDb();
    await cleanUp(db, async () => {
      const m = memberIds.map(() => "?").join(",");
      await db.query(`DELETE FROM email_outbox WHERE member_id IN (${m})`, memberIds);
      const [events] = await db.query<RowDataPacket[]>("SELECT id FROM events WHERE title LIKE ?", [`%${RUN}%`]);
      const ids = events.map((e) => e.id as string);
      if (ids.length) {
        const s = ids.map(() => "?").join(",");
        await db.query(`DELETE FROM audit_events WHERE entity_id IN (${s})`, ids);
        await db.query(`DELETE FROM events WHERE id IN (${s})`, ids);
      }
      await db.query(`DELETE FROM member_email_preferences WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM consent_log WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, memberIds);
      await db.query(`DELETE FROM chapters WHERE id IN (${chapterIds.map(() => "?").join(",")})`, chapterIds);
    });
  });

  test("each registration change queues the right email; only confirmed guests get the venue and calendar file", async () => {
    const ev = await published();
    const [a, b] = await Promise.all([member("a"), member("b")]);
    await register(a, ev.id, {});
    await register(b, ev.id, {});
    const mails = await outbox(ev.id);
    const toA = mails.find((m) => m.member_id === a.id)!;
    const toB = mails.find((m) => m.member_id === b.id)!;
    assert.equal(toA.template, "registration_confirmed");
    assert.ok(toA.attachment_ics?.includes("BEGIN:VEVENT") && toA.body_text.includes("4 Lane"));
    assert.equal(toA.to_email, `${RUN}-a@example.test`);
    assert.equal(toB.template, "registration_waitlisted");
    assert.ok(!toB.attachment_ics && !toB.body_text.includes("4 Lane") && toB.body_text.includes("number 1"));
    assert.equal(toA.list_unsubscribe, null, "service emails can't be unsubscribed from");

    assert.ok((await cancelRegistration(a.id, ev.id)).ok);
    assert.deepEqual(await templatesFor(ev.id, b.id), ["registration_waitlisted", "waitlist_promoted"]);

    // Wording changes don't email anyone; a new place does.
    const load = async () => (await getEventForEdit(lead, ev.id))!;
    const v1 = await load();
    const reworded = validateEventInput({ ...v1.values, summary: "A breakfast to test emails, reworded." });
    assert.ok(reworded.ok && (await updateEvent(lead, ev.id, reworded.data, v1.sequence)).ok);
    assert.ok(!(await templatesFor(ev.id, b.id)).includes("event_changed"));
    const v2 = await load();
    const moved = validateEventInput({ ...v2.values, venueAddress: "9 New Road" });
    assert.ok(moved.ok && (await updateEvent(lead, ev.id, moved.data, v2.sequence)).ok);
    const changed = (await outbox(ev.id)).find((m) => m.member_id === b.id && m.template === "event_changed")!;
    assert.ok(changed.body_text.includes("9 New Road") && changed.attachment_ics);

    assert.ok((await changeEventStatus(lead, ev.id, "cancel")).ok);
    assert.ok((await templatesFor(ev.id, b.id)).includes("event_cancelled"));
    const cancelMail = (await outbox(ev.id)).find((m) => m.member_id === b.id && m.template === "event_cancelled")!;
    assert.ok(cancelMail.attachment_ics?.includes("STATUS:CANCELLED"), "confirmed guests get a file that removes it from their calendar");
    assert.ok(cancelMail.expires_at, "every message has an expiry");
    assert.ok(!(await templatesFor(ev.id, a.id)).includes("event_cancelled"), "someone who already cancelled isn't told again");
  });

  test("announcements: two organizers, opted-in guests only, unsubscribe works", async () => {
    const ev = await published({ capacity: "" });
    const [keen, quiet] = await Promise.all([member("keen"), member("quiet")]);
    await register(keen, ev.id, {}, new Date(), true);
    await register(quiet, ev.id, {}, new Date(), false);
    const draft = await draftAnnouncement(lead, ev.id, { subject: "Parking", body: "Use gate two, please.", audience: "confirmed" });
    assert.ok(draft.ok);
    if (!draft.ok) return;
    const self = await approveAndSend(lead, draft.data.id);
    assert.ok(!self.ok && /different organizer/.test(self.message));
    const sent = await approveAndSend(second, draft.data.id);
    assert.ok(sent.ok && sent.data.sent === 1);
    assert.deepEqual(await templatesFor(ev.id, quiet.id), ["registration_confirmed"]);
    const ann = (await outbox(ev.id)).find((m) => m.template === "announcement")!;
    assert.equal(ann.member_id, keen.id);
    assert.ok(ann.list_unsubscribe?.includes("/api/email/unsubscribe?t="));
    assert.equal((await approveAndSend(second, draft.data.id)).ok, false, "can't send twice");

    for (const n of [1, 2]) {
      const d = await draftAnnouncement(lead, ev.id, { subject: `Note ${n}`, body: "Another short update.", audience: "confirmed" });
      assert.ok(d.ok && (await approveAndSend(second, d.data.id)).ok);
    }
    const fourth = await draftAnnouncement(lead, ev.id, { subject: "Too many", body: "One more update today.", audience: "confirmed" });
    assert.ok(fourth.ok);
    if (!fourth.ok) return;
    const capped = await approveAndSend(second, fourth.data.id);
    assert.ok(!capped.ok && /3 messages/.test(capped.message));
    assert.ok((await discardAnnouncement(second, fourth.data.id)).ok);

    const reg = (await getGuestList(lead, ev.id))!.guests.find((g) => g.email.startsWith(`${RUN}-keen`))!;
    assert.ok(await stopUpdates(reg.id));
    const after = await draftAnnouncement(lead, ev.id, { subject: "Later", body: "Sent after opting out.", audience: "confirmed" });
    await getDb().execute("UPDATE event_announcements SET sent_at = sent_at - INTERVAL 2 DAY WHERE event_id = ? AND status = 'sent'", [ev.id]);
    const none = after.ok ? await approveAndSend(second, after.data.id) : null;
    assert.ok(none?.ok && none.data.sent === 0, "nobody who opted out is emailed");
  });

  test("the worker sends with the dedupe key, retries outages with backoff and gives up on bad messages", async () => {
    const ev = await published({ capacity: "" });
    const [ok1, flaky, bad] = await Promise.all([member("ok1"), member("flaky"), member("bad")]);
    for (const p of [ok1, flaky, bad]) await register(p, ev.id, {});
    const seenKeys: string[] = [];
    const fake = (async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { to: string[] };
      seenKeys.push(new Headers(init?.headers).get("Idempotency-Key") ?? "");
      if (body.to[0].startsWith(`${RUN}-flaky`)) return new Response("{}", { status: 503 });
      if (body.to[0].startsWith(`${RUN}-bad`)) return new Response(JSON.stringify({ name: "validation_error" }), { status: 422 });
      return new Response(JSON.stringify({ id: `prov-${randomUUID()}` }), { status: 200 });
    }) as typeof fetch;
    await processOutbox(200, fake, 0);
    const byMember = async (id: string) => (await outbox(ev.id)).find((m) => m.member_id === id)!;
    const s1 = await byMember(ok1.id);
    assert.equal(s1.status, "sent");
    assert.ok(s1.provider_id.startsWith("prov-"));
    assert.ok(seenKeys.includes(s1.dedupe_key));
    const s2 = await byMember(flaky.id);
    assert.equal(s2.status, "queued");
    assert.equal(Number(s2.attempts), 1);
    assert.ok(new Date(s2.send_after).getTime() > Date.now() - 60_000, "waits before the next try");
    assert.equal((await byMember(bad.id)).status, "failed");
  });

  test("a rate limit puts the batch back without using up retries; expired mail is never claimed", async () => {
    const ev = await published({ capacity: "" });
    const [r1, r2] = await Promise.all([member("rl1"), member("rl2")]);
    await register(r1, ev.id, {});
    await register(r2, ev.id, {});
    const limited = (async () => new Response("{}", { status: 429 })) as typeof fetch;
    await processOutbox(200, limited, 0);
    for (const m of await outbox(ev.id)) {
      assert.equal(m.status, "queued");
      assert.equal(Number(m.attempts), 0, "a rate limit doesn't count as an attempt");
    }
    await getDb().execute("UPDATE email_outbox SET send_after = UTC_TIMESTAMP() - INTERVAL 1 MINUTE, expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE event_id = ?", [ev.id]);
    let called = 0;
    await processOutbox(200, (async () => { called += 1; return new Response(JSON.stringify({ id: "x" }), { status: 200 }); }) as typeof fetch, 0);
    assert.equal(called, 0);
    assert.ok((await outbox(ev.id)).every((m) => m.status === "skipped"));
  });

  test("cancelling drops queued mail; a rescheduled event gets fresh reminders", async () => {
    const ev = await published({ capacity: "", date: istDate(1), start: "08:30", end: "" });
    const guest = await member("resched");
    await register(guest, ev.id, {});
    await getDb().execute("INSERT INTO email_outbox (id, dedupe_key, member_id, to_email, template, event_id, subject, status, send_after, created_at) VALUES (?, ?, ?, 'x@example.test', 'reminder_24h', ?, 'r', 'queued', UTC_TIMESTAMP() + INTERVAL 1 HOUR, UTC_TIMESTAMP())",
      [randomUUID(), `test:${RUN}:${randomUUID()}`, guest.id, ev.id]);
    assert.ok((await cancelRegistration(guest.id, ev.id)).ok);
    assert.ok((await outbox(ev.id)).filter((m) => m.member_id === guest.id).every((m) => m.status !== "queued"), "nothing left to send after cancelling");

    const again = await member("resched2");
    await register(again, ev.id, {});
    await queueReminders();
    const before = (await outbox(ev.id)).filter((m) => m.member_id === again.id && m.template === "reminder_24h").length;
    const loaded = (await getEventForEdit(lead, ev.id))!;
    const moved = validateEventInput({ ...loaded.values, start: "09:30" });
    assert.ok(moved.ok && (await updateEvent(lead, ev.id, moved.data, loaded.sequence)).ok);
    await queueReminders();
    const after = (await outbox(ev.id)).filter((m) => m.member_id === again.id && m.template === "reminder_24h");
    const startsIn = (Date.parse(`${istDate(1)}T09:30:00+05:30`) - Date.now()) / 60_000;
    if (startsIn > 180 && startsIn <= 24 * 60 && before === 1) {
      assert.equal(after.length, 2, "a new reminder for the new time");
      assert.equal(after.filter((m) => m.status === "queued").length, 1, "the old one was dropped");
    }
  });

  test("reminders go once to confirmed guests within the window, and respect the off switch", async () => {
    const tomorrow = istDate(1);
    const ev = await published({ capacity: "", date: tomorrow, start: "08:30", end: "" });
    const [yes, off] = await Promise.all([member("rem-yes"), member("rem-off")]);
    await register(yes, ev.id, {});
    await register(off, ev.id, {});
    await setReminderPreference(off.id, false);
    await queueReminders();
    await queueReminders();
    const reminders = (await outbox(ev.id)).filter((m) => m.template.startsWith("reminder_"));
    // Tomorrow 08:30 IST is 3 to 24 hours away for most of the day; skip the check in the few hours it isn't.
    const startsInMinutes = (Date.parse(`${tomorrow}T08:30:00+05:30`) - Date.now()) / 60_000;
    if (startsInMinutes > 180 && startsInMinutes <= 24 * 60) {
      assert.equal(reminders.length, 1, "exactly one reminder, even when the cron runs twice");
      assert.equal(reminders[0].member_id, yes.id);
      assert.ok(reminders[0].list_unsubscribe && reminders[0].expires_at);
    } else {
      assert.equal(reminders.filter((m) => m.member_id === off.id).length, 0);
    }
  });
});
