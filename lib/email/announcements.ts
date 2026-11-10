import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { canOperateOn } from "../circle-connect/access.ts";
import { audit, fail, ok, rows, withTx, type Result } from "../circle-connect/db.ts";
import type { EventScope } from "../events/access.ts";
import { istNowKey } from "../events/calendar.ts";
import { queueEventEmails } from "./outbox.ts";
import { emailConfig } from "./resend.ts";

// Organizer messages to an event's guests. One organizer drafts; a different organizer approves,
// and only then is it sent, and only to guests who ticked "email me updates" when registering.
// At most three go out per event per day, so guests are never flooded.

export const SUBJECT_MAX = 150;
export const BODY_MAX = 5000;
const DAILY_CAP = 3;

export type Audience = "confirmed" | "confirmed_waitlisted";

export interface AnnouncementInput { subject: string; body: string; audience: Audience }

export function validateAnnouncement(raw: { subject?: unknown; body?: unknown; audience?: unknown }): Result<AnnouncementInput> {
  const subject = typeof raw.subject === "string" ? raw.subject.replace(/[\r\n]+/g, " ").trim() : "";
  const body = typeof raw.body === "string" ? raw.body.trim() : "";
  const audience = raw.audience === "confirmed_waitlisted" ? "confirmed_waitlisted" : raw.audience === "confirmed" ? "confirmed" : null;
  if (subject.length < 3 || subject.length > SUBJECT_MAX) return fail("invalid", `Write a subject of 3 to ${SUBJECT_MAX} characters.`);
  if (body.length < 10 || body.length > BODY_MAX) return fail("invalid", `Write a message of 10 to ${BODY_MAX.toLocaleString("en-IN")} characters.`);
  if (!audience) return fail("invalid", "Choose who should get it.");
  return ok({ subject, body, audience });
}

async function eventChapter(eventId: string): Promise<{ chapterId: string | null } | null> {
  const [row] = await rows<RowDataPacket>(null, "SELECT chapter_id FROM events WHERE id = ?", [eventId]);
  return row ? { chapterId: row.chapter_id } : null;
}

export interface AnnouncementRow {
  id: string;
  subject: string;
  body: string;
  audience: Audience;
  status: "draft" | "sent" | "discarded";
  createdBy: string;
  createdByName: string;
  approvedByName: string | null;
  sentCount: number;
  createdAt: Date;
  sentAt: Date | null;
}

export async function listAnnouncements(scope: EventScope, eventId: string): Promise<{ items: AnnouncementRow[]; optedIn: { confirmed: number; waitlisted: number } } | null> {
  const event = await eventChapter(eventId);
  if (!event || !canOperateOn(scope, event.chapterId)) return null;
  const [list, counts] = await Promise.all([
    rows<RowDataPacket>(
      null,
      `SELECT a.*, c.full_name AS creator, ap.full_name AS approver FROM event_announcements a
         JOIN member_accounts c ON c.id = a.created_by LEFT JOIN member_accounts ap ON ap.id = a.approved_by
        WHERE a.event_id = ? AND a.status <> 'discarded' ORDER BY a.created_at DESC LIMIT 50`,
      [eventId],
    ),
    rows<RowDataPacket>(null, "SELECT status, COUNT(*) AS n FROM event_registrations WHERE event_id = ? AND updates_opt_in = 1 GROUP BY status", [eventId]),
  ]);
  const count = (s: string) => Number(counts.find((c) => c.status === s)?.n ?? 0);
  return {
    optedIn: { confirmed: count("confirmed"), waitlisted: count("waitlisted") },
    items: list.map((a) => ({
      id: a.id, subject: a.subject, body: a.body, audience: a.audience, status: a.status, createdBy: a.created_by, createdByName: a.creator || "An organizer",
      approvedByName: a.approver ?? null, sentCount: Number(a.sent_count), createdAt: a.created_at, sentAt: a.sent_at,
    })),
  };
}

export async function draftAnnouncement(scope: EventScope, eventId: string, input: AnnouncementInput): Promise<Result<{ id: string }>> {
  const event = await eventChapter(eventId);
  if (!event) return fail("not_found", "That event no longer exists.");
  if (!canOperateOn(scope, event.chapterId)) return fail("forbidden", "You can only message guests of events in your own chapter.");
  const id = randomUUID();
  return withTx(async (conn) => {
    await conn.execute("INSERT INTO event_announcements (id, event_id, subject, body, audience, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())",
      [id, eventId, input.subject, input.body, input.audience, scope.memberId]);
    await audit(conn, scope.memberId, "event.announcement_drafted", "event", eventId, { announcementId: id });
    return ok({ id });
  });
}

async function announcementEvent(announcementId: string): Promise<string | null> {
  const [ref] = await rows<RowDataPacket>(null, "SELECT event_id FROM event_announcements WHERE id = ?", [announcementId]);
  return ref?.event_id ?? null;
}

export async function approveAndSend(scope: EventScope, announcementId: string): Promise<Result<{ sent: number }>> {
  if (!emailConfig()) return fail("invalid_state", "Email isn't set up on this server yet, so nothing can be sent.");
  // Found outside the transaction: the first read inside must be the event lock, so the cap,
  // the guest list and the event details are all read fresh, after anyone ahead of us commits.
  const eventId = await announcementEvent(announcementId);
  if (!eventId) return fail("not_found", "That message no longer exists.");
  return withTx(async (conn) => {
    const [event] = await rows<RowDataPacket>(
      conn,
      "SELECT chapter_id, status, CONCAT(DATE_FORMAT(event_date, '%Y-%m-%d'), 'T', TIME_FORMAT(start_time, '%H:%i')) AS start_key FROM events WHERE id = ? FOR UPDATE",
      [eventId],
    );
    const [a] = await rows<RowDataPacket>(conn, "SELECT * FROM event_announcements WHERE id = ? AND event_id = ? FOR UPDATE", [announcementId, eventId]);
    if (!a || !event) return fail("not_found", "That message no longer exists.");
    if (!canOperateOn(scope, event.chapter_id)) return fail("forbidden", "You can only message guests of events in your own chapter.");
    if (a.status !== "draft") return fail("invalid_state", "This message has already been sent or discarded.");
    if (a.created_by === scope.memberId) return fail("forbidden", "A different organizer needs to approve this message. That's the two-person check.");
    if (event.status !== "published") return fail("invalid_state", "Messages can only go to guests of a published event.");
    if (event.start_key <= istNowKey(new Date())) return fail("invalid_state", "The event has started, so messages can't be sent from here any more.");
    const [recent] = await rows<RowDataPacket>(conn, "SELECT COUNT(*) AS n FROM event_announcements WHERE event_id = ? AND status = 'sent' AND sent_count > 0 AND sent_at > UTC_TIMESTAMP() - INTERVAL 1 DAY", [eventId]);
    if (Number(recent?.n ?? 0) >= DAILY_CAP) return fail("limit", `This event has already had ${DAILY_CAP} messages in the last day. Try again tomorrow.`);

    const statuses = a.audience === "confirmed_waitlisted" ? ["confirmed", "waitlisted"] : ["confirmed"];
    const guests = await rows<RowDataPacket>(
      conn,
      `SELECT id, member_id, status FROM event_registrations WHERE event_id = ? AND updates_opt_in = 1 AND status IN (${statuses.map(() => "?").join(",")})`,
      [eventId, ...statuses],
    );
    const sent = await queueEventEmails(conn, eventId, guests.map((g) => ({
      kind: "announcement" as const, memberId: g.member_id, dedupeKey: `ann:${a.id}:${g.id}`, confirmed: g.status === "confirmed",
      announcement: { subject: a.subject, body: a.body }, unsubscribe: { kind: "updates" as const, id: g.id },
    })));
    await conn.execute("UPDATE event_announcements SET status = 'sent', approved_by = ?, sent_count = ?, sent_at = UTC_TIMESTAMP() WHERE id = ?", [scope.memberId, sent, a.id]);
    await audit(conn, scope.memberId, "event.announcement_sent", "event", eventId, { announcementId: a.id, recipients: sent, draftedBy: a.created_by });
    return ok({ sent });
  });
}

export async function discardAnnouncement(scope: EventScope, announcementId: string): Promise<Result<undefined>> {
  const eventId = await announcementEvent(announcementId);
  if (!eventId) return fail("not_found", "That message no longer exists.");
  return withTx(async (conn) => {
    // Same lock order as approving: the event first, then the message.
    const [event] = await rows<RowDataPacket>(conn, "SELECT chapter_id FROM events WHERE id = ? FOR UPDATE", [eventId]);
    const [msg] = await rows<RowDataPacket>(conn, "SELECT id, event_id, status FROM event_announcements WHERE id = ? AND event_id = ? FOR UPDATE", [announcementId, eventId]);
    if (!msg || !event) return fail("not_found", "That message no longer exists.");
    const a = { id: msg.id as string, event_id: msg.event_id as string, status: msg.status as string, chapter_id: event.chapter_id as string | null };
    if (!canOperateOn(scope, a.chapter_id)) return fail("forbidden", "You can only manage messages for events in your own chapter.");
    if (a.status !== "draft") return fail("invalid_state", "Only drafts can be discarded.");
    await conn.execute("UPDATE event_announcements SET status = 'discarded' WHERE id = ?", [a.id]);
    await audit(conn, scope.memberId, "event.announcement_discarded", "event", a.event_id, { announcementId: a.id });
    return ok(undefined);
  });
}
