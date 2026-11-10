import "server-only";
import { randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDb } from "../db.ts";
import { rows } from "../circle-connect/db.ts";
import { buildCalendar } from "../events/ics.ts";
import { mapsSearchUrl } from "../events/input.ts";
import type { EventDetail } from "../events/types.ts";
import { siteUrl } from "../site-url.ts";
import { emailConfig, sendViaResend } from "./resend.ts";
import { renderEmail, type EmailEvent, type EmailKind } from "./templates.ts";
import { emailTokenSecret, makeUnsubscribeToken, type UnsubscribeTarget } from "./tokens.ts";

// The email outbox. queueEventEmail() runs inside the caller's transaction, so a message exists
// only if the change behind it was saved. processOutbox() claims queued rows with a unique token
// (so two workers never send the same row), sends them, and retries failures with backoff.
// With no email settings, nothing is queued: switching email on later never sends a backlog.

const MAX_ATTEMPTS = 5;
const BATCH = 20;
const STALE_CLAIM_MINUTES = 10;
const PAUSE_MS = 550; // stay under Resend's per-second rate limit
const KEEP_BODIES_DAYS = 30;

interface EventEmailRow extends RowDataPacket {
  id: string;
  slug: string;
  title: string;
  summary: string;
  event_date: string;
  start_time: string;
  end_time: string | null;
  area: string;
  venue_name: string | null;
  venue_address: string | null;
  maps_url: string | null;
  address_visibility: "public" | "confirmed";
  status: string;
  sequence: number;
  updated_at: Date;
  starts_utc: Date;
}

async function loadEvent(conn: PoolConnection, eventId: string): Promise<EventEmailRow | null> {
  const [row] = await rows<EventEmailRow>(
    conn,
    `SELECT id, slug, title, summary, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, TIME_FORMAT(start_time, '%H:%i') AS start_time,
            TIME_FORMAT(end_time, '%H:%i') AS end_time, area, venue_name, venue_address, maps_url, address_visibility, status, sequence, updated_at,
            TIMESTAMP(event_date, start_time) - INTERVAL 330 MINUTE AS starts_utc
       FROM events WHERE id = ?`,
    [eventId],
  );
  return row ?? null;
}

function emailEvent(row: EventEmailRow): EmailEvent {
  return {
    title: row.title, slug: row.slug, date: row.event_date, start: row.start_time, end: row.end_time, area: row.area,
    venueName: row.venue_name, venueAddress: row.venue_address, mapsUrl: row.maps_url ?? mapsSearchUrl([row.venue_name, row.venue_address, row.area]),
  };
}

/** The confirmed guest's calendar file, with the full venue. A cancelled event's file removes it from their calendar. */
function icsFor(row: EventEmailRow, base: string): string {
  const detail: EventDetail = {
    id: row.id, slug: row.slug, title: row.title, category: "workshop", date: row.event_date, start: row.start_time, end: row.end_time,
    summary: row.summary, description: null, area: row.area, venue: row.venue_name, address: row.venue_address, mapsUrl: row.maps_url,
    addressVisibility: row.address_visibility, hosts: [], rsvpUrl: null, image: null, status: "published", hasPage: true,
    cancelled: row.status === "cancelled", capacity: null, registrationMode: "open", visibility: "public", sequence: Number(row.sequence), updatedAt: row.updated_at,
    pricePaise: null, currency: "INR", refundCutoffHours: null,
  };
  return buildCalendar([detail], { siteUrl: base, name: row.title });
}

const ATTACH_ICS: ReadonlySet<EmailKind> = new Set(["registration_confirmed", "waitlist_promoted", "event_changed", "event_cancelled"]);
/** News that stays useful after the event's start time, so it gets a short fixed lifetime instead. */
const AFTER_START_OK: ReadonlySet<EmailKind> = new Set(["registration_declined", "registration_removed", "event_cancelled", "hold_expired", "payment_refunded"]);
const SHORT_LIFETIME_MS = 48 * 60 * 60 * 1000;
const TICKET_KINDS: ReadonlySet<EmailKind> = new Set(["registration_confirmed", "waitlist_promoted", "reminder_24h", "reminder_2h"]);
const INSERT_CHUNK = 100;

export interface QueueItem {
  kind: EmailKind;
  memberId: string;
  dedupeKey: string;
  /** The recipient has a confirmed place: include the venue and calendar file. */
  confirmed: boolean;
  waitlistPosition?: number | null;
  announcement?: { subject: string; body: string };
  unsubscribe?: UnsubscribeTarget;
  payBy?: Date | null;
  receipt?: { amount: string; paymentId: string } | null;
  /** Don't send after this moment (UTC). Defaults to the event's start (or 48 hours for after-the-fact news). */
  expiresAt?: Date | null;
}

export type QueueOptions = QueueItem & { eventId: string };

/**
 * Writes rendered emails for one event to the outbox: the event is read once and recipients in one
 * query, then rows are inserted in batches, so a big guest list doesn't hold the event lock for long.
 * Returns how many were queued (0 when email is off; duplicates are ignored).
 */
export async function queueEventEmails(conn: PoolConnection, eventId: string, items: readonly QueueItem[]): Promise<number> {
  if (!emailConfig() || items.length === 0) return 0;
  const event = await loadEvent(conn, eventId);
  if (!event) return 0;
  const ids = [...new Set(items.map((i) => i.memberId))];
  const members = new Map(
    (await rows<RowDataPacket>(conn, `SELECT id, email_normalized, full_name, status FROM member_accounts WHERE id IN (${ids.map(() => "?").join(",")})`, ids))
      .filter((m) => m.status !== "deleted" && m.status !== "suspended" && m.email_normalized)
      .map((m) => [m.id as string, m]),
  );

  const base = siteUrl();
  const secret = emailTokenSecret();
  const startsAt = new Date(event.starts_utc);
  const tickets = new Map(
    (await rows<RowDataPacket>(conn, `SELECT member_id, ticket_code FROM event_registrations WHERE event_id = ? AND status = 'confirmed' AND member_id IN (${ids.map(() => "?").join(",")})`, [eventId, ...ids]))
      .map((r) => [r.member_id as string, r.ticket_code as string]),
  );
  const values: (string | Date | null)[][] = [];
  for (const item of items) {
    const member = members.get(item.memberId);
    if (!member) continue;
    // Optional mail must carry a working unsubscribe; without a signing secret it isn't sent at all.
    if (item.unsubscribe && !secret) {
      console.error("[email] not queuing optional mail: set EMAIL_TOKEN_SECRET or NEXTAUTH_SECRET for unsubscribe links");
      continue;
    }
    const token = item.unsubscribe ? encodeURIComponent(makeUnsubscribeToken(item.unsubscribe, secret)) : null;
    const rendered = renderEmail({
      kind: item.kind,
      guestName: member.full_name || "",
      event: emailEvent(event),
      siteUrl: base,
      showVenue: item.confirmed,
      waitlistPosition: item.waitlistPosition,
      announcement: item.announcement,
      payBy: item.payBy,
      receipt: item.receipt,
      ticketCode: TICKET_KINDS.has(item.kind) ? tickets.get(item.memberId) ?? null : null,
      unsubscribeUrl: token ? `${base}/email/unsubscribe?t=${token}` : null,
      unsubscribeLabel: item.unsubscribe?.kind === "reminders" ? "Stop event reminder emails" : "Stop updates about this event",
    });
    const expires = item.expiresAt ?? item.payBy ?? (AFTER_START_OK.has(item.kind) ? new Date(Date.now() + SHORT_LIFETIME_MS) : startsAt);
    values.push([
      randomUUID(), item.dedupeKey.slice(0, 190), item.memberId, member.email_normalized, item.kind, eventId, rendered.subject, rendered.text, rendered.html,
      item.confirmed && ATTACH_ICS.has(item.kind) ? icsFor(event, base) : null, token ? `${base}/api/email/unsubscribe?t=${token}` : null, expires,
    ]);
  }

  let queued = 0;
  for (let i = 0; i < values.length; i += INSERT_CHUNK) {
    const chunk = values.slice(i, i + INSERT_CHUNK);
    const [result] = await conn.query<import("mysql2").ResultSetHeader>(
      `INSERT IGNORE INTO email_outbox (id, dedupe_key, member_id, to_email, template, event_id, subject, body_text, body_html, attachment_ics,
         list_unsubscribe, expires_at, status, send_after, created_at)
       VALUES ${chunk.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'queued', UTC_TIMESTAMP(), UTC_TIMESTAMP())").join(", ")}`,
      chunk.flat(),
    );
    queued += result.affectedRows;
  }
  return queued;
}

/** One email. Returns false when email is off, the member can't be emailed, or it was already queued. */
export async function queueEventEmail(conn: PoolConnection, opts: QueueOptions): Promise<boolean> {
  const { eventId, ...item } = opts;
  return (await queueEventEmails(conn, eventId, [item])) === 1;
}

/** Drops queued mail for a registration that no longer holds a place (e.g. a reminder after cancelling). */
export async function skipQueuedFor(conn: PoolConnection, eventId: string, memberId: string): Promise<void> {
  await conn.execute(
    "UPDATE email_outbox SET status = 'skipped', last_error = 'no longer registered' WHERE event_id = ? AND member_id = ? AND status = 'queued'",
    [eventId, memberId],
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface OutboxRun { sent: number; failed: number; retrying: number; skipped: number }

// One sender per server process: bursts of sign-ups start many after() calls, and running them
// all at once would multiply the send rate past Resend's limit.
let running: Promise<OutboxRun> | null = null;

/** Sends what's due. Safe to call from anywhere: one run per process, and each row is claimed by one worker. */
export function processOutbox(limit = BATCH, fetchImpl: typeof fetch = fetch, pauseMs = PAUSE_MS): Promise<OutboxRun> {
  if (running) return running;
  running = runOutbox(limit, fetchImpl, pauseMs).finally(() => { running = null; });
  return running;
}

async function runOutbox(limit: number, fetchImpl: typeof fetch, pauseMs: number): Promise<OutboxRun> {
  const run: OutboxRun = { sent: 0, failed: 0, retrying: 0, skipped: 0 };
  const config = emailConfig();
  if (!config) return run;
  const db = getDb();

  // Recover rows a crashed worker claimed but never finished, and drop messages that expired.
  await db.execute(`UPDATE email_outbox SET status = 'queued', claim_token = NULL WHERE status = 'sending' AND claimed_at < UTC_TIMESTAMP() - INTERVAL ${STALE_CLAIM_MINUTES} MINUTE`);
  const [expired] = await db.execute<import("mysql2").ResultSetHeader>(
    "UPDATE email_outbox SET status = 'skipped', last_error = 'expired before sending' WHERE status = 'queued' AND expires_at IS NOT NULL AND expires_at <= UTC_TIMESTAMP()",
  );
  run.skipped += expired.affectedRows;

  const token = randomUUID();
  await db.execute(
    `UPDATE email_outbox SET status = 'sending', claim_token = ?, claimed_at = UTC_TIMESTAMP(), attempts = attempts + 1
      WHERE status = 'queued' AND send_after <= UTC_TIMESTAMP() AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())
      ORDER BY send_after LIMIT ${Number(limit)}`,
    [token],
  );
  const claimed = await rows<RowDataPacket>(null, "SELECT * FROM email_outbox WHERE claim_token = ? AND status = 'sending' ORDER BY send_after", [token]);

  for (const [i, m] of claimed.entries()) {
    if (i > 0 && pauseMs > 0) await sleep(pauseMs);
    const result = await sendViaResend({
      idempotencyKey: m.dedupe_key, from: config.from, replyTo: config.replyTo, to: m.to_email, subject: m.subject,
      text: m.body_text ?? "", html: m.body_html ?? "", listUnsubscribe: m.list_unsubscribe,
      ics: m.attachment_ics ? { filename: "event.ics", content: m.attachment_ics } : null,
    }, config.apiKey, fetchImpl);
    // Every update checks the claim, so a row recovered by another worker is never overwritten.
    if (result.ok) {
      await db.execute("UPDATE email_outbox SET status = 'sent', provider_id = ?, sent_at = UTC_TIMESTAMP(), claim_token = NULL, last_error = NULL WHERE id = ? AND claim_token = ?", [result.providerId, m.id, token]);
      run.sent += 1;
    } else if (result.rateLimited) {
      // Too fast: put this and the rest of the batch back without using up their retries.
      await db.execute(
        `UPDATE email_outbox SET status = 'queued', claim_token = NULL, attempts = GREATEST(attempts - 1, 0), last_error = ?, send_after = UTC_TIMESTAMP() + INTERVAL 1 MINUTE
          WHERE claim_token = ? AND status = 'sending'`,
        [result.error, token],
      );
      run.retrying += claimed.length - i;
      break;
    } else if (result.permanent || Number(m.attempts) >= MAX_ATTEMPTS) {
      await db.execute("UPDATE email_outbox SET status = 'failed', last_error = ?, claim_token = NULL WHERE id = ? AND claim_token = ?", [result.error, m.id, token]);
      console.error("[email] gave up on a message", { id: m.id, template: m.template, error: result.error });
      run.failed += 1;
    } else {
      // Back off 2, 4, 8, 16 minutes.
      const wait = 2 ** Number(m.attempts);
      await db.execute(`UPDATE email_outbox SET status = 'queued', last_error = ?, claim_token = NULL, send_after = UTC_TIMESTAMP() + INTERVAL ${wait} MINUTE WHERE id = ? AND claim_token = ?`, [result.error, m.id, token]);
      run.retrying += 1;
    }
  }
  return run;
}

/** Clears message bodies after a while; who was emailed what, and when, stays for the record. */
export async function purgeOldBodies(): Promise<number> {
  const [r] = await getDb().execute<import("mysql2").ResultSetHeader>(
    `UPDATE email_outbox SET body_text = NULL, body_html = NULL, attachment_ics = NULL
      WHERE status IN ('sent', 'failed', 'skipped') AND body_text IS NOT NULL AND created_at < UTC_TIMESTAMP() - INTERVAL ${KEEP_BODIES_DAYS} DAY`,
  );
  return r.affectedRows;
}

