import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { canOperateOn } from "../circle-connect/access.ts";
import { audit, fail, isDuplicateKey, ok, rows, withTx, type Result } from "../circle-connect/db.ts";
import type { EventScope } from "./access.ts";
import { istNowKey } from "./calendar.ts";
import { WINDOW_MESSAGE, checkInWindow, parseTicketInput } from "./checkin.ts";
import { STATUS_LABEL, seatFree, type RegistrationStatus } from "./registration.ts";
import { isDeadlock, ticketCode } from "./registrations-store.ts";

// Door check-in. Organizers in scope only. Each change locks the event row first, like every other
// registration change, so a walk-in can't take a seat someone else is being confirmed into.

export type ScanResult =
  | { kind: "checked_in"; registrationId: string; name: string }
  | { kind: "already"; registrationId: string; name: string; at: Date }
  | { kind: "not_confirmed"; name: string; status: RegistrationStatus }
  | { kind: "wrong_event"; otherTitle: string | null }
  | { kind: "not_found" }
  | { kind: "invalid" }
  | { kind: "closed"; message: string };

interface DoorEvent { id: string; chapterId: string | null; status: string; visibility: string; startKey: string; capacity: number | null; paid: boolean }

async function lockDoorEvent(conn: import("mysql2/promise").PoolConnection, eventId: string): Promise<DoorEvent | null> {
  const [row] = await rows<RowDataPacket>(
    conn,
    `SELECT id, chapter_id, status, visibility, capacity, price_paise, CONCAT(DATE_FORMAT(event_date, '%Y-%m-%d'), 'T', TIME_FORMAT(start_time, '%H:%i')) AS start_key
       FROM events WHERE id = ? FOR UPDATE`,
    [eventId],
  );
  return row ? { id: row.id, chapterId: row.chapter_id, status: row.status, visibility: row.visibility, paid: Boolean(row.price_paise), startKey: row.start_key, capacity: row.capacity === null ? null : Number(row.capacity) } : null;
}

function doorCheck(scope: EventScope, event: DoorEvent | null, now: Date): Result<DoorEvent> {
  if (!event) return fail("not_found", "That event no longer exists.");
  if (!canOperateOn(scope, event.chapterId)) return fail("forbidden", "You can only check guests in for events in your own chapter.");
  if (event.status !== "published") return fail("invalid_state", event.status === "cancelled" ? "This event was cancelled." : "This event isn't published.");
  const window = checkInWindow(event.startKey, istNowKey(now));
  if (window !== "open") return fail("invalid_state", WINDOW_MESSAGE[window]);
  return ok(event);
}

/** Scan or type a ticket: a valid, confirmed ticket for this event is checked in straight away. */
export async function scanTicket(scope: EventScope, eventId: string, raw: unknown, now: Date = new Date()): Promise<Result<ScanResult>> {
  const code = parseTicketInput(raw);
  if (!code) return ok({ kind: "invalid" });
  return withTx(async (conn) => {
    const door = doorCheck(scope, await lockDoorEvent(conn, eventId), now);
    if (!door.ok) return door.code === "invalid_state" ? ok({ kind: "closed", message: door.message }) : door;

    const [reg] = await rows<RowDataPacket>(
      conn,
      `SELECT r.id, r.event_id, r.status, r.checked_in_at, m.full_name, m.status AS account_status, e.title, e.chapter_id
         FROM event_registrations r JOIN member_accounts m ON m.id = r.member_id JOIN events e ON e.id = r.event_id
        WHERE r.ticket_code = ?`,
      [code],
    );
    if (!reg) return ok({ kind: "not_found" });
    // Another event's ticket: name it only if this organizer could see that event anyway.
    if (reg.event_id !== eventId) return ok({ kind: "wrong_event", otherTitle: canOperateOn(scope, reg.chapter_id) ? reg.title : null });
    const name = reg.full_name || "Guest";
    if (reg.status !== "confirmed") return ok({ kind: "not_confirmed", name, status: reg.status });
    if (reg.account_status === "suspended" || reg.account_status === "deleted") return ok({ kind: "closed", message: `${name}'s account is closed. Check with the other organizers.` });
    if (reg.checked_in_at) return ok({ kind: "already", registrationId: reg.id, name, at: reg.checked_in_at });
    await conn.execute("UPDATE event_registrations SET checked_in_at = UTC_TIMESTAMP(), checked_in_by = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?", [scope.memberId, reg.id]);
    await audit(conn, scope.memberId, "event.checked_in", "event", eventId, { registrationId: reg.id, via: "ticket" });
    return ok({ kind: "checked_in", registrationId: reg.id, name });
  });
}

/** Check in (or undo) from the door list, for guests without their ticket. */
export async function setCheckedIn(scope: EventScope, eventId: string, registrationId: string, checkedIn: boolean, now: Date = new Date()): Promise<Result<{ name: string }>> {
  return withTx(async (conn) => {
    const door = doorCheck(scope, await lockDoorEvent(conn, eventId), now);
    if (!door.ok) return door;
    const [reg] = await rows<RowDataPacket>(
      conn,
      "SELECT r.id, r.status, r.checked_in_at, m.full_name FROM event_registrations r JOIN member_accounts m ON m.id = r.member_id WHERE r.id = ? AND r.event_id = ? FOR UPDATE",
      [registrationId, eventId],
    );
    if (!reg) return fail("not_found", "That guest isn't registered for this event.");
    const name = reg.full_name || "Guest";
    if (checkedIn) {
      if (reg.status !== "confirmed") return fail("invalid_state", `${name} isn't confirmed (${STATUS_LABEL[reg.status as RegistrationStatus].toLowerCase()}).`);
      if (reg.checked_in_at) return ok({ name });
      await conn.execute("UPDATE event_registrations SET checked_in_at = UTC_TIMESTAMP(), checked_in_by = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?", [scope.memberId, reg.id]);
      await audit(conn, scope.memberId, "event.checked_in", "event", eventId, { registrationId: reg.id, via: "list" });
    } else {
      if (!reg.checked_in_at) return ok({ name });
      await conn.execute("UPDATE event_registrations SET checked_in_at = NULL, checked_in_by = NULL, updated_at = UTC_TIMESTAMP() WHERE id = ?", [reg.id]);
      await audit(conn, scope.memberId, "event.check_in_undone", "event", eventId, { registrationId: reg.id });
    }
    return ok({ name });
  });
}

/**
 * Someone at the door without a place: if they have a member account and there's a seat, they're
 * confirmed and checked in at once. People without an account sign in on their phone first.
 */
export async function addWalkIn(scope: EventScope, eventId: string, rawEmail: unknown, now: Date = new Date()): Promise<Result<{ id: string; name: string; email: string; walkIn: boolean }>> {
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase().slice(0, 320) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("invalid", "Enter the email address they sign in with.");
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await withTx(async (conn) => {
        const door = doorCheck(scope, await lockDoorEvent(conn, eventId), now);
        if (!door.ok) return door;
        const accounts = await rows<RowDataPacket>(conn, "SELECT id, full_name, status FROM member_accounts WHERE email_normalized = ? AND status NOT IN ('deleted', 'suspended')", [email]);
        if (accounts.length === 0) return fail("not_found", "No member account uses that email. Ask them to sign in with Google on their phone and register on the event page.");
        if (accounts.length > 1) return fail("invalid_state", "More than one account uses that email. Ask them to register on their phone instead.");
        const person = accounts[0];
        const name = person.full_name || email;
        if (door.data.visibility === "members" && person.status !== "active") return fail("not_eligible", `This event is for active members, and ${name}'s membership isn't active yet.`);

        // No FOR UPDATE: the event lock already serialises this, and locking a missing row takes a gap lock.
        const [reg] = await rows<RowDataPacket>(conn, "SELECT id, status, checked_in_at FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, person.id]);
        if (reg?.status === "declined") return fail("not_eligible", `${name} was declined for this event. Check with the other organizers first.`);
        // A paid event's walk-ins pay on their own phone; the desk never hands out a paid seat for free.
        if (door.data.paid && reg?.status !== "confirmed") return fail("not_eligible", "This is a paid event, so seats are only sold online before it starts. The desk can't add paid places.");
        if (reg?.status === "confirmed") {
          if (!reg.checked_in_at) {
            await conn.execute("UPDATE event_registrations SET checked_in_at = UTC_TIMESTAMP(), checked_in_by = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?", [scope.memberId, reg.id]);
            await audit(conn, scope.memberId, "event.checked_in", "event", eventId, { registrationId: reg.id, via: "email" });
          }
          return ok({ id: reg.id as string, name, email, walkIn: false });
        }
        const [count] = await rows<RowDataPacket>(conn, "SELECT COUNT(*) AS n FROM event_registrations WHERE event_id = ? AND status = 'confirmed'", [eventId]);
        if (!seatFree(Number(count?.n ?? 0), door.data.capacity)) return fail("limit", "The event is full. Raise the capacity in the event settings if there's room.");
        const id = reg?.id ?? randomUUID();
        if (reg) {
          await conn.execute(
            `UPDATE event_registrations SET status = 'confirmed', walk_in = 1, waitlisted_at = NULL, cancelled_at = NULL, decided_by = ?, decided_at = UTC_TIMESTAMP(),
               checked_in_at = UTC_TIMESTAMP(), checked_in_by = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?`,
            [scope.memberId, scope.memberId, id],
          );
        } else {
          await conn.execute(
            `INSERT INTO event_registrations (id, event_id, member_id, status, ticket_code, walk_in, decided_by, decided_at, checked_in_at, checked_in_by, created_at, updated_at)
             VALUES (?, ?, ?, 'confirmed', ?, 1, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP(), ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP())`,
            [id, eventId, person.id, ticketCode(), scope.memberId, scope.memberId],
          );
        }
        await audit(conn, scope.memberId, "event.walk_in", "event", eventId, { registrationId: id, from: reg?.status ?? null });
        return ok({ id, name, email, walkIn: true });
      });
    } catch (error) {
      // A clashing ticket code, or a deadlock the database resolved by rolling us back: try again.
      if (!(isDuplicateKey(error) || isDeadlock(error)) || attempt === 3) throw error;
    }
  }
  return fail("invalid_state", "Please try again.");
}

export interface DoorGuest { id: string; name: string; email: string; checkedInAt: Date | null; walkIn: boolean }

/** Confirmed guests for the door list, with counts. */
export async function getDoorList(scope: EventScope, eventId: string): Promise<{ title: string; slug: string; status: string; startKey: string; capacity: number | null; guests: DoorGuest[] } | null> {
  const [event] = await rows<RowDataPacket>(null,
    "SELECT id, chapter_id, title, slug, status, capacity, CONCAT(DATE_FORMAT(event_date, '%Y-%m-%d'), 'T', TIME_FORMAT(start_time, '%H:%i')) AS start_key FROM events WHERE id = ?", [eventId]);
  if (!event || !canOperateOn(scope, event.chapter_id)) return null;
  const list = await rows<RowDataPacket>(null,
    `SELECT r.id, r.checked_in_at, r.walk_in, m.full_name, m.email_normalized FROM event_registrations r JOIN member_accounts m ON m.id = r.member_id
      WHERE r.event_id = ? AND r.status = 'confirmed' ORDER BY m.full_name`, [eventId]);
  return {
    title: event.title, slug: event.slug, status: event.status, startKey: event.start_key, capacity: event.capacity === null ? null : Number(event.capacity),
    guests: list.map((g) => ({ id: g.id, name: g.full_name || "(no name)", email: g.email_normalized, checkedInAt: g.checked_in_at, walkIn: Boolean(g.walk_in) })),
  };
}

/** For the QR link opened in a phone's camera app: which of this organizer's events the ticket is for. */
export async function findTicketEvent(scope: EventScope, raw: unknown): Promise<{ eventId: string; title: string } | null> {
  const code = parseTicketInput(raw);
  if (!code) return null;
  const [row] = await rows<RowDataPacket>(null, "SELECT e.id, e.title, e.chapter_id FROM event_registrations r JOIN events e ON e.id = r.event_id WHERE r.ticket_code = ?", [code]);
  if (!row || !canOperateOn(scope, row.chapter_id)) return null;
  return { eventId: row.id, title: row.title };
}
