import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { canOperateOn } from "../circle-connect/access.ts";
import { audit, fail, isDuplicateKey, ok, parseJson, rows, withTx, type Result } from "../circle-connect/db.ts";
import type { EventScope } from "./access.ts";
import { istNowKey } from "./calendar.ts";
import { queueEventEmail, queueEventEmails, skipQueuedFor } from "../email/outbox.ts";
import {
  ACTIVE_STATUSES, HOLD_MINUTES, TICKET_ALPHABET, holdUntil, initialStatus, promotableCount, refundOnGuestCancel, registrationGate, statusAfterApproval, validateAnswers,
  type Answers, type Question, type QuestionInput, type RegistrationStatus,
} from "./registration.ts";

// Registrations. Every change locks the event row first (SELECT ... FOR UPDATE), counts seats
// under that lock and writes in the same transaction, so concurrent sign-ups can't overbook.
// Answers and contact details are returned only to organizers in scope.

const CONSENT_PURPOSE = "event_registration";
const CONSENT_VERSION = "events-2026-11";
const MAX_TICKET_TRIES = 5;
const TICKET_LENGTH = 10;

/** The database broke a lock cycle by rolling this transaction back; it's safe to run it again. */
export function isDeadlock(error: unknown): boolean {
  const code = typeof error === "object" && error !== null ? (error as { code?: string }).code : undefined;
  return code === "ER_LOCK_DEADLOCK" || code === "ER_LOCK_WAIT_TIMEOUT";
}

export function ticketCode(): string {
  return Array.from({ length: TICKET_LENGTH }, () => TICKET_ALPHABET[randomInt(TICKET_ALPHABET.length)]).join("");
}

interface LockedEvent {
  id: string;
  chapterId: string | null;
  mode: string;
  status: "draft" | "published" | "cancelled";
  visibility: "public" | "members";
  startKey: string;
  startsAtMs: number;
  capacity: number | null;
  /** Null for a free event. */
  pricePaise: number | null;
  refundCutoffHours: number | null;
}

async function lockEvent(conn: PoolConnection, eventId: string): Promise<LockedEvent | null> {
  const [row] = await rows<RowDataPacket>(
    conn,
    `SELECT id, chapter_id, registration_mode, status, visibility, capacity, price_paise, refund_cutoff_hours,
            CONCAT(DATE_FORMAT(event_date, '%Y-%m-%d'), 'T', TIME_FORMAT(start_time, '%H:%i')) AS start_key,
            TIMESTAMP(event_date, start_time) - INTERVAL 330 MINUTE AS starts_utc
       FROM events WHERE id = ? FOR UPDATE`,
    [eventId],
  );
  if (!row) return null;
  return {
    id: row.id, chapterId: row.chapter_id, mode: row.registration_mode, status: row.status, visibility: row.visibility, startKey: row.start_key,
    startsAtMs: new Date(row.starts_utc).getTime(), capacity: row.capacity === null ? null : Number(row.capacity),
    pricePaise: row.price_paise ? Number(row.price_paise) : null, refundCutoffHours: row.refund_cutoff_hours === null ? null : Number(row.refund_cutoff_hours),
  };
}

/** Seats in use: confirmed places plus places held while someone pays. */
const taken = (c: Record<RegistrationStatus, number>) => c.confirmed + c.awaiting_payment;

/**
 * Releases seats whose payment hold ran out (caller holds the event lock), and tells those guests.
 * Their unpaid Razorpay orders are marked abandoned; a payment that still arrives is refunded.
 */
export async function releaseExpiredHolds(conn: PoolConnection, eventId: string): Promise<number> {
  const expired = await rows<RowDataPacket>(conn,
    "SELECT id, member_id FROM event_registrations WHERE event_id = ? AND status = 'awaiting_payment' AND hold_expires_at <= UTC_TIMESTAMP()", [eventId]);
  for (const r of expired) {
    await conn.execute("UPDATE event_registrations SET status = 'cancelled', cancelled_at = UTC_TIMESTAMP(), hold_expires_at = NULL, updated_at = UTC_TIMESTAMP() WHERE id = ?", [r.id]);
    await conn.execute("UPDATE event_orders SET status = 'abandoned' WHERE registration_id = ? AND status IN ('creating', 'created', 'attempted')", [r.id]);
    await audit(conn, null, "event.payment_hold_expired", "event", eventId, { registrationId: r.id });
    await queueEventEmail(conn, { kind: "hold_expired", memberId: r.member_id, eventId, dedupeKey: `hold:${r.id}:${randomUUID()}`, confirmed: false });
  }
  return expired.length;
}

const REFUND_NOW = "status = 'refund_pending', refund_reason = ?, refund_requested_at = UTC_TIMESTAMP(), next_attempt_at = UTC_TIMESTAMP()";

/** Marks the payment that confirmed this place for a full refund (the refund worker sends it after commit). */
async function requestRefund(conn: PoolConnection, registrationId: string, reason: string): Promise<boolean> {
  const [r] = await conn.execute<import("mysql2").ResultSetHeader>(
    `UPDATE event_payments SET ${REFUND_NOW} WHERE registration_id = ? AND status = 'applied'`, [reason, registrationId]);
  return r.affectedRows > 0;
}

/**
 * The organizer cancelled the event: every payment that holds a place goes back, open orders and
 * unpaid holds end quietly (they've been told the event is cancelled). Caller holds the event lock.
 */
export async function refundEvent(conn: PoolConnection, eventId: string): Promise<number> {
  await conn.execute("UPDATE event_orders SET status = 'abandoned' WHERE event_id = ? AND status IN ('creating', 'created', 'attempted')", [eventId]);
  await conn.execute("UPDATE event_registrations SET status = 'cancelled', cancelled_at = UTC_TIMESTAMP(), hold_expires_at = NULL, updated_at = UTC_TIMESTAMP() WHERE event_id = ? AND status = 'awaiting_payment'", [eventId]);
  const [r] = await conn.execute<import("mysql2").ResultSetHeader>(
    `UPDATE event_payments SET ${REFUND_NOW} WHERE event_id = ? AND status = 'applied'`, ["event_cancelled", eventId]);
  return r.affectedRows;
}

/** Releases expired holds and offers the freed seats to the waitlist straight away. Caller holds the event lock. */
async function releaseAndPromote(conn: PoolConnection, event: LockedEvent): Promise<void> {
  if ((await releaseExpiredHolds(conn, event.id)) > 0 && event.status === "published") await promoteWaitlist(conn, event.id, event.capacity, null);
}

async function countByStatus(conn: PoolConnection | null, eventId: string): Promise<Record<RegistrationStatus, number>> {
  const list = await rows<RowDataPacket>(conn, "SELECT status, COUNT(*) AS n FROM event_registrations WHERE event_id = ? GROUP BY status", [eventId]);
  const counts: Record<RegistrationStatus, number> = { pending: 0, awaiting_payment: 0, confirmed: 0, waitlisted: 0, declined: 0, cancelled: 0 };
  for (const r of list) counts[r.status as RegistrationStatus] = Number(r.n);
  return counts;
}

// ---------- Questions ----------

export async function getQuestions(conn: PoolConnection | null, eventId: string): Promise<Question[]> {
  const list = await rows<RowDataPacket>(conn, "SELECT id, label, kind, options, required FROM event_questions WHERE event_id = ? ORDER BY position", [eventId]);
  return list.map((q) => ({ id: q.id, label: q.label, kind: q.kind, options: parseJson<string[]>(q.options, []), required: Boolean(q.required) }));
}

/** Question ids that at least one guest has answered (answers are stored keyed by question id). */
async function answeredQuestionIds(conn: PoolConnection, eventId: string): Promise<Set<string>> {
  const list = await rows<RowDataPacket>(conn, "SELECT answers FROM event_registrations WHERE event_id = ? AND answers IS NOT NULL", [eventId]);
  const ids = new Set<string>();
  for (const r of list) for (const key of Object.keys(parseJson<Record<string, unknown>>(r.answers, {}))) ids.add(key);
  return ids;
}

/**
 * Replaces the event's questions, keeping the ids of ones that still exist so old answers still
 * match. Once a question has answers, its type can't change, its choices can only be added to,
 * and it can't be deleted, so no guest's answer is lost or misread. Returns the saved questions.
 */
export async function writeQuestions(conn: PoolConnection, eventId: string, questions: readonly QuestionInput[]): Promise<Result<Question[]>> {
  const current = new Map((await getQuestions(conn, eventId)).map((q) => [q.id, q]));
  const answered = await answeredQuestionIds(conn, eventId);
  const kept: string[] = [];
  for (const q of questions) {
    const before = q.id ? current.get(q.id) : undefined;
    if (!before || !answered.has(before.id)) continue;
    if (before.kind !== q.kind) return fail("invalid", `Guests have already answered "${before.label}", so its answer type can't change. Add a new question instead.`);
    if (before.options.some((o) => !q.options.includes(o))) return fail("invalid", `Guests have already answered "${before.label}", so its existing choices can't be removed or renamed. You can add new ones.`);
  }
  const keptIds = new Set(questions.map((q) => q.id).filter((id) => id && current.has(id)));
  const lost = [...current.values()].find((q) => answered.has(q.id) && !keptIds.has(q.id));
  if (lost) return fail("invalid", `Guests have already answered "${lost.label}", so it can't be removed. Make it optional instead.`);

  for (const [position, q] of questions.entries()) {
    const id = q.id && current.has(q.id) ? q.id : randomUUID();
    kept.push(id);
    if (current.has(id)) {
      await conn.execute("UPDATE event_questions SET position = ?, label = ?, kind = ?, options = ?, required = ? WHERE id = ? AND event_id = ?",
        [position, q.label, q.kind, q.options.length ? JSON.stringify(q.options) : null, q.required ? 1 : 0, id, eventId]);
    } else {
      await conn.execute("INSERT INTO event_questions (id, event_id, position, label, kind, options, required) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [id, eventId, position, q.label, q.kind, q.options.length ? JSON.stringify(q.options) : null, q.required ? 1 : 0]);
    }
  }
  const removed = [...current.keys()].filter((id) => !kept.includes(id));
  if (removed.length) await conn.query(`DELETE FROM event_questions WHERE event_id = ? AND id IN (${removed.map(() => "?").join(",")})`, [eventId, ...removed]);
  return ok(await getQuestions(conn, eventId));
}

// ---------- Waitlist ----------

/** Moves people up from the waitlist, oldest first, while seats are free. Caller holds the event lock. */
/**
 * Moves people up from the waitlist, oldest first, while seats are free. Caller holds the event lock.
 * On a paid event they're offered the seat and given a day (never past the start) to pay for it.
 */
export async function promoteWaitlist(conn: PoolConnection, eventId: string, capacity: number | null, actorId: string | null): Promise<string[]> {
  const [event] = await rows<RowDataPacket>(conn, "SELECT price_paise, TIMESTAMP(event_date, start_time) - INTERVAL 330 MINUTE AS starts_utc FROM events WHERE id = ?", [eventId]);
  const paid = Boolean(event?.price_paise);
  // Once the event has started, a freed seat isn't offered to anyone: they may not be there, and a
  // paid offer would expire at once.
  if (!event || new Date(event.starts_utc).getTime() <= Date.now()) return [];
  const counts = await countByStatus(conn, eventId);
  const n = promotableCount(taken(counts), capacity, counts.waitlisted);
  if (n === 0) return [];
  const next = await rows<RowDataPacket>(conn, `SELECT id, member_id FROM event_registrations WHERE event_id = ? AND status = 'waitlisted' ORDER BY waitlisted_at, id LIMIT ${Number(n)}`, [eventId]);
  const hold = paid ? holdUntil(Date.now(), new Date(event.starts_utc).getTime(), HOLD_MINUTES.offered) : null;
  for (const r of next) {
    await conn.execute("UPDATE event_registrations SET status = ?, hold_expires_at = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?", [paid ? "awaiting_payment" : "confirmed", hold, r.id]);
    await audit(conn, actorId, "event.waitlist_promoted", "event", eventId, { registrationId: r.id, paid });
    await queueEventEmail(conn, paid
      ? { kind: "payment_due", memberId: r.member_id, eventId, dedupeKey: `due:${r.id}:${randomUUID()}`, confirmed: false, payBy: hold }
      : { kind: "waitlist_promoted", memberId: r.member_id, eventId, dedupeKey: `promoted:${r.id}:${randomUUID()}`, confirmed: true });
  }
  return next.map((r) => r.id as string);
}

/** Number of confirmed guests now, for checking a capacity change. Caller holds the event lock. */
export async function confirmedCount(conn: PoolConnection, eventId: string): Promise<number> {
  return taken(await countByStatus(conn, eventId));
}

// ---------- Guest side ----------

export interface Registrant { id: string; status: string }

export interface MyRegistration {
  status: RegistrationStatus;
  /** Only for the guest's own confirmed place: the code behind their QR ticket. */
  ticketCode: string | null;
  checkedIn: boolean;
  /** 1 = next in line. Only for the waitlist. */
  waitlistPosition: number | null;
  /** For a place held while paying: when the hold ends. */
  holdExpiresAt: Date | null;
  /** A payment was seen and Razorpay is still capturing it: don't offer to pay again. */
  paymentProcessing: boolean;
}

export interface RegistrationView {
  questions: Question[];
  /** Seats in use (confirmed, plus held while someone pays), for "places left". */
  confirmed: number;
  capacity: number | null;
  mine: MyRegistration | null;
}

export async function getRegistrationView(eventId: string, capacity: number | null, memberId: string | null): Promise<RegistrationView> {
  const [questions, counts] = await Promise.all([getQuestions(null, eventId), countByStatus(null, eventId)]);
  let mine: MyRegistration | null = null;
  if (memberId) {
    const [row] = await rows<RowDataPacket>(null, "SELECT id, status, waitlisted_at, ticket_code, checked_in_at, hold_expires_at FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, memberId]);
    if (row) {
      let position: number | null = null;
      if (row.status === "waitlisted") {
        const [ahead] = await rows<RowDataPacket>(null,
          // Same order as promoteWaitlist: time joined, then id as a tie-breaker.
          `SELECT COUNT(*) AS n FROM event_registrations r JOIN event_registrations me ON me.id = ?
            WHERE r.event_id = ? AND r.status = 'waitlisted' AND (r.waitlisted_at < me.waitlisted_at OR (r.waitlisted_at = me.waitlisted_at AND r.id < me.id))`,
          [row.id, eventId]);
        position = Number(ahead?.n ?? 0) + 1;
      }
      mine = {
        status: row.status, waitlistPosition: position, ticketCode: row.status === "confirmed" ? row.ticket_code : null, checkedIn: Boolean(row.checked_in_at),
        holdExpiresAt: row.status === "awaiting_payment" ? row.hold_expires_at : null,
        paymentProcessing: row.status === "awaiting_payment" && (await rows<RowDataPacket>(null,
          "SELECT 1 FROM event_orders WHERE registration_id = ? AND status = 'attempted' LIMIT 1", [row.id])).length > 0,
      };
    }
  }
  return { questions, confirmed: taken(counts), capacity, mine };
}

export type RegisterOutcome = Result<{ status: RegistrationStatus; already: boolean }> & { questionId?: string };

/** The email for a registration's new status, with the waitlist number when relevant. */
async function queueStatusEmail(conn: PoolConnection, eventId: string, registrationId: string, memberId: string, status: RegistrationStatus, removed = false, payBy: Date | null = null): Promise<void> {
  if (status === "awaiting_payment") {
    // At checkout there's nothing to email yet; an approved request is told to pay by the deadline.
    if (payBy) await queueEventEmail(conn, { kind: "payment_due", memberId, eventId, dedupeKey: `due:${registrationId}:${randomUUID()}`, confirmed: false, payBy });
    return;
  }
  const kind = status === "confirmed" ? "registration_confirmed" : status === "waitlisted" ? "registration_waitlisted" : status === "pending" ? "registration_pending" : removed ? "registration_removed" : "registration_declined";
  let position: number | null = null;
  if (status === "waitlisted") {
    const [row] = await rows<RowDataPacket>(conn, "SELECT COUNT(*) AS n FROM event_registrations WHERE event_id = ? AND status = 'waitlisted'", [eventId]);
    position = Number(row?.n ?? 0);
  }
  await queueEventEmail(conn, { kind, memberId, eventId, dedupeKey: `reg:${registrationId}:${status}:${randomUUID()}`, confirmed: status === "confirmed", waitlistPosition: position });
}

export async function register(member: Registrant, eventId: string, rawAnswers: unknown, now: Date = new Date(), updatesOptIn = false): Promise<RegisterOutcome> {
  for (let attempt = 1; attempt <= MAX_TICKET_TRIES; attempt += 1) {
    try {
      return await withTx(async (conn) => {
        const event = await lockEvent(conn, eventId);
        if (!event) return fail("not_found", "That event no longer exists.");
        const gate = registrationGate(event, member, istNowKey(now));
        if (!gate.ok) return fail("not_eligible", gate.reason);
        // The waitlist gets freed seats before a newcomer does.
        await releaseAndPromote(conn, event);

        // No FOR UPDATE: the event-row lock already serialises everything for this event, and a
        // locking read on a missing row would take a gap lock that can deadlock with other events.
        const [existing] = await rows<RowDataPacket>(conn, "SELECT id, status, updates_opt_in FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, member.id]);
        if (existing && ACTIVE_STATUSES.includes(existing.status)) return ok({ status: existing.status as RegistrationStatus, already: true });
        if (existing?.status === "declined") return fail("not_eligible", "The organizers couldn't offer you a place at this event.");

        const answers = validateAnswers(await getQuestions(conn, eventId), rawAnswers);
        if (!answers.ok) return { ...fail("invalid", answers.message), questionId: answers.questionId };

        const counts = await countByStatus(conn, eventId);
        const status = initialStatus(gate.mode, taken(counts), event.capacity, event.pricePaise !== null);
        const hold = status === "awaiting_payment" ? holdUntil(now.getTime(), event.startsAtMs, HOLD_MINUTES.checkout) : null;
        const answersJson = Object.keys(answers.data).length ? JSON.stringify(answers.data) : null;
        const optIn = updatesOptIn ? 1 : 0;
        const registrationId = existing?.id ?? randomUUID();
        const waitlistedAt = status === "waitlisted" ? "UTC_TIMESTAMP(6)" : "NULL";
        if (existing) {
          // Coming back after cancelling: same row, fresh place in line.
          await conn.execute(
            `UPDATE event_registrations SET status = ?, answers = ?, updates_opt_in = ?, waitlisted_at = ${waitlistedAt}, hold_expires_at = ?, cancelled_at = NULL, decided_by = NULL, decided_at = NULL,
               checked_in_at = NULL, checked_in_by = NULL, walk_in = 0,
               created_at = UTC_TIMESTAMP(6), updated_at = UTC_TIMESTAMP() WHERE id = ?`,
            [status, answersJson, optIn, hold, existing.id],
          );
        } else {
          await conn.execute(
            `INSERT INTO event_registrations (id, event_id, member_id, status, answers, updates_opt_in, ticket_code, waitlisted_at, hold_expires_at, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ${waitlistedAt}, ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP())`,
            [registrationId, eventId, member.id, status, answersJson, optIn, ticketCode(), hold],
          );
        }
        await conn.execute("INSERT INTO consent_log (id, member_id, purpose, granted, policy_version, context_id) VALUES (?, ?, ?, 1, ?, ?)",
          [randomUUID(), member.id, CONSENT_PURPOSE, CONSENT_VERSION, eventId]);
        // Record the choice when it's new or changed (coming back unticked withdraws an earlier yes).
        if (updatesOptIn || Number(existing?.updates_opt_in ?? 0) === 1) {
          await conn.execute("INSERT INTO consent_log (id, member_id, purpose, granted, policy_version, context_id) VALUES (?, ?, 'event_updates', ?, ?, ?)",
            [randomUUID(), member.id, optIn, CONSENT_VERSION, eventId]);
        }
        await audit(conn, member.id, "event.registered", "event", eventId, { status, updatesOptIn });
        await queueStatusEmail(conn, eventId, registrationId, member.id, status);
        return ok({ status, already: false });
      });
    } catch (error) {
      // Retried: a clashing ticket code, or a deadlock the database resolved by rolling us back.
      // A duplicate registration is caught above under the event lock.
      if (!(isDuplicateKey(error) || isDeadlock(error)) || attempt === MAX_TICKET_TRIES) throw error;
    }
  }
  return fail("invalid_state", "Please try again.");
}

/** What happened to the money when a guest cancelled. */
export type CancelOutcome = { refund: "none" | "full" | "not_eligible" };

export async function cancelRegistration(memberId: string, eventId: string, now: Date = new Date()): Promise<Result<CancelOutcome>> {
  return withTx(async (conn) => {
    const event = await lockEvent(conn, eventId);
    if (!event) return fail("not_found", "That event no longer exists.");
    if (event.startKey <= istNowKey(now)) return fail("invalid_state", "The event has already started, so registrations can't be cancelled here. Let an organizer know.");
    const [reg] = await rows<RowDataPacket>(conn, "SELECT id, status FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, memberId]);
    if (!reg || !ACTIVE_STATUSES.includes(reg.status)) return fail("invalid_state", "You don't have a place to cancel.");
    // A check-in only counts for a confirmed place, so it goes with the place.
    await conn.execute("UPDATE event_registrations SET status = 'cancelled', cancelled_at = UTC_TIMESTAMP(), waitlisted_at = NULL, hold_expires_at = NULL, checked_in_at = NULL, checked_in_by = NULL, walk_in = 0, updated_at = UTC_TIMESTAMP() WHERE id = ?", [reg.id]);
    await skipQueuedFor(conn, eventId, memberId);
    // An unpaid hold just ends; a paid place is refunded in full if it's inside the event's refund window.
    await conn.execute("UPDATE event_orders SET status = 'abandoned' WHERE registration_id = ? AND status IN ('creating', 'created', 'attempted')", [reg.id]);
    let refund: CancelOutcome["refund"] = "none";
    if (reg.status === "confirmed") {
      const [payment] = await rows<RowDataPacket>(conn, "SELECT razorpay_payment_id FROM event_payments WHERE registration_id = ? AND status = 'applied'", [reg.id]);
      if (payment) {
        if (refundOnGuestCancel(event.refundCutoffHours, event.startsAtMs, now.getTime())) {
          await requestRefund(conn, reg.id, "guest_cancelled");
          refund = "full";
        } else {
          // Kept under the event's rule, and never swept into a later refund for this registration.
          await conn.execute("UPDATE event_payments SET status = 'forfeited' WHERE razorpay_payment_id = ?", [payment.razorpay_payment_id]);
          refund = "not_eligible";
        }
      }
    }
    await audit(conn, memberId, "event.registration_cancelled", "event", eventId, { from: reg.status, refund });
    if ((reg.status === "confirmed" || reg.status === "awaiting_payment") && event.status === "published") await promoteWaitlist(conn, eventId, event.capacity, null);
    return ok({ refund });
  });
}

export interface MyEventRow {
  slug: string;
  title: string;
  date: string;
  start: string;
  end: string | null;
  area: string;
  eventStatus: "published" | "cancelled" | "draft";
  status: RegistrationStatus;
}

export async function listMyRegistrations(memberId: string): Promise<MyEventRow[]> {
  const list = await rows<RowDataPacket>(
    null,
    `SELECT e.slug, e.title, DATE_FORMAT(e.event_date, '%Y-%m-%d') AS event_date, TIME_FORMAT(e.start_time, '%H:%i') AS start_time,
            TIME_FORMAT(e.end_time, '%H:%i') AS end_time, e.area, e.status AS event_status, r.status
       FROM event_registrations r JOIN events e ON e.id = r.event_id
      WHERE r.member_id = ? AND e.status <> 'draft'
      ORDER BY e.event_date DESC, e.start_time DESC LIMIT 200`,
    [memberId],
  );
  return list.map((r) => ({ slug: r.slug, title: r.title, date: r.event_date, start: r.start_time, end: r.end_time, area: r.area, eventStatus: r.event_status, status: r.status }));
}

// ---------- Organizer side ----------

export interface Guest {
  id: string;
  name: string;
  email: string;
  status: RegistrationStatus;
  answers: Answers;
  registeredAt: Date;
  waitlistedAt: Date | null;
  checkedInAt: Date | null;
  walkIn: boolean;
  /** The latest payment for this place, on a paid event. */
  payment: string | null;
}

export interface GuestList {
  event: { id: string; title: string; slug: string; mode: string; capacity: number | null; status: string };
  questions: Question[];
  guests: Guest[];
  counts: Record<RegistrationStatus, number>;
}

export async function getGuestList(scope: EventScope, eventId: string): Promise<GuestList | null> {
  const [event] = await rows<RowDataPacket>(null, "SELECT id, chapter_id, title, slug, registration_mode, capacity, status FROM events WHERE id = ?", [eventId]);
  if (!event || !canOperateOn(scope, event.chapter_id)) return null;
  const [questions, counts, list] = await Promise.all([
    getQuestions(null, eventId),
    countByStatus(null, eventId),
    rows<RowDataPacket>(
      null,
      `SELECT r.id, r.status, r.answers, r.created_at, r.waitlisted_at, r.checked_in_at, r.walk_in, m.full_name, m.email_normalized,
              COALESCE(
                (SELECT p.status FROM event_payments p WHERE p.registration_id = r.id ORDER BY p.created_at DESC LIMIT 1),
                (SELECT o.status FROM event_orders o WHERE o.registration_id = r.id ORDER BY o.created_at DESC LIMIT 1)
              ) AS payment
         FROM event_registrations r JOIN member_accounts m ON m.id = r.member_id
        WHERE r.event_id = ?
        ORDER BY FIELD(r.status, 'pending', 'awaiting_payment', 'confirmed', 'waitlisted', 'declined', 'cancelled'), r.waitlisted_at, r.id`,
      [eventId],
    ),
  ]);
  return {
    event: { id: event.id, title: event.title, slug: event.slug, mode: event.registration_mode, capacity: event.capacity === null ? null : Number(event.capacity), status: event.status },
    questions,
    counts,
    guests: list.map((g) => ({ id: g.id, name: g.full_name || "(no name)", email: g.email_normalized, status: g.status, answers: parseJson<Answers>(g.answers, {}), registeredAt: g.created_at, waitlistedAt: g.waitlisted_at, checkedInAt: g.checked_in_at, walkIn: Boolean(g.walk_in), payment: g.payment ?? null })),
  };
}

export type GuestDecision = "approve" | "decline";

export async function decideRegistration(scope: EventScope, eventId: string, registrationId: string, decision: GuestDecision, now: Date = new Date()): Promise<Result<{ status: RegistrationStatus }>> {
  return withTx(async (conn) => {
    const event = await lockEvent(conn, eventId);
    if (!event) return fail("not_found", "That event no longer exists.");
    if (!canOperateOn(scope, event.chapterId)) return fail("forbidden", "You can only manage guests for events in your own chapter.");
    await releaseAndPromote(conn, event);
    const [reg] = await rows<RowDataPacket>(conn, "SELECT id, member_id, status FROM event_registrations WHERE id = ? AND event_id = ? FOR UPDATE", [registrationId, eventId]);
    if (!reg) return fail("not_found", "That registration no longer exists.");

    let next: RegistrationStatus;
    if (decision === "approve") {
      if (reg.status !== "pending") return fail("invalid_state", "Only requests waiting for approval can be approved.");
      if (event.status !== "published") return fail("invalid_state", "Approve guests once the event is published.");
      if (event.mode !== "open" && event.mode !== "approval") return fail("invalid_state", "Registration is off for this event. Turn it back on to approve requests, or decline them.");
      if (event.startKey <= istNowKey(now)) return fail("invalid_state", "The event has started, so new guests can't be approved.");
      next = statusAfterApproval(taken(await countByStatus(conn, eventId)), event.capacity, event.pricePaise !== null);
    } else {
      if (!ACTIVE_STATUSES.includes(reg.status)) return fail("invalid_state", "This guest isn't registered any more.");
      next = "declined";
    }
    // An approved request on a paid event gets a day (never past the start) to pay for the seat.
    const payBy = next === "awaiting_payment" ? holdUntil(now.getTime(), event.startsAtMs, HOLD_MINUTES.offered) : null;
    await conn.execute(
      `UPDATE event_registrations SET status = ?, decided_by = ?, decided_at = UTC_TIMESTAMP(), updated_at = UTC_TIMESTAMP(), hold_expires_at = ?,
         checked_in_at = IF(? = 'declined', NULL, checked_in_at), checked_in_by = IF(? = 'declined', NULL, checked_in_by),
         waitlisted_at = ${next === "waitlisted" ? "UTC_TIMESTAMP(6)" : "NULL"} WHERE id = ?`,
      [next, scope.memberId, payBy, next, next, reg.id],
    );
    // Removing someone who paid always refunds them in full; an unpaid hold just ends.
    if (next === "declined") {
      await conn.execute("UPDATE event_orders SET status = 'abandoned' WHERE registration_id = ? AND status IN ('creating', 'created', 'attempted')", [reg.id]);
      await requestRefund(conn, reg.id, "removed");
    }
    await audit(conn, scope.memberId, decision === "approve" ? "event.registration_approved" : "event.registration_declined", "event", eventId, { registrationId: reg.id, from: reg.status, to: next });
    // Removing someone who had a place reads differently from turning down a request.
    if (next === "declined") await skipQueuedFor(conn, eventId, reg.member_id);
    await queueStatusEmail(conn, eventId, reg.id, reg.member_id, next, decision === "decline" && reg.status !== "pending", payBy);
    // Once the event has started, a freed seat isn't handed to someone who may not be there.
    if ((reg.status === "confirmed" || reg.status === "awaiting_payment") && event.status === "published" && event.startKey > istNowKey(now)) await promoteWaitlist(conn, eventId, event.capacity, scope.memberId);
    return ok({ status: next });
  });
}

/** Emails everyone holding a place (pending, confirmed, waitlisted). Caller holds the event lock. */
export async function notifyGuests(conn: PoolConnection, eventId: string, kind: "event_changed" | "event_cancelled", dedupePrefix: string): Promise<number> {
  const guests = await rows<RowDataPacket>(conn, "SELECT id, member_id, status FROM event_registrations WHERE event_id = ? AND status IN ('pending', 'awaiting_payment', 'confirmed', 'waitlisted')", [eventId]);
  // Mail queued for the old details (or a cancelled event) is no longer right.
  await conn.execute(
    `UPDATE email_outbox SET status = 'skipped', last_error = 'superseded' WHERE event_id = ? AND status = 'queued' AND template ${kind === "event_cancelled" ? "<> 'event_cancelled'" : "IN ('reminder_24h', 'reminder_2h', 'event_changed')"}`,
    [eventId],
  );
  return queueEventEmails(conn, eventId, guests.map((g) => ({ kind, memberId: g.member_id, dedupeKey: `${dedupePrefix}:${g.id}`, confirmed: g.status === "confirmed" })));
}
