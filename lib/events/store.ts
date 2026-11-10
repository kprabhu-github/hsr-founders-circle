import "server-only";
import { randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { canOperateOn, scopeFilter } from "../circle-connect/access.ts";
import { audit, fail, isDuplicateKey, ok, rows, withTx, type Result } from "../circle-connect/db.ts";
import type { EventScope } from "./access.ts";
import { eventSlug, type EventFormValues, type EventInput } from "./input.ts";
import { confirmedCount, getQuestions, isDeadlock, notifyGuests, promoteWaitlist, refundEvent, writeQuestions } from "./registrations-store.ts";
import { toEventDetail, type EventRow } from "./rows.ts";
import type { EventDetail, EventStatus } from "./types.ts";
import type { Question } from "./registration.ts";
import { istNowKey } from "./calendar.ts";

// Events in MySQL. Public reads return published and cancelled events only; members-only events
// need an active member. Every organizer write is scope-checked here (not only in the action),
// runs in one transaction and leaves an audit row.

const EVENT_COLUMNS = `e.id, e.chapter_id, e.slug, e.title, e.category, e.summary, e.description,
  DATE_FORMAT(e.event_date, '%Y-%m-%d') AS event_date, TIME_FORMAT(e.start_time, '%H:%i') AS start_time,
  TIME_FORMAT(e.end_time, '%H:%i') AS end_time, e.area, e.venue_name, e.venue_address, e.maps_url,
  e.address_visibility, e.capacity, e.registration_mode, e.rsvp_url, e.visibility, e.status, e.sequence, e.updated_at,
  e.price_paise, e.currency, e.refund_cutoff_hours`;

type Row = EventRow & RowDataPacket;

async function hostsFor(conn: PoolConnection | null, ids: readonly string[]): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (ids.length === 0) return map;
  const list = await rows<RowDataPacket>(conn, `SELECT event_id, display_name FROM event_hosts WHERE event_id IN (${ids.map(() => "?").join(",")}) ORDER BY event_id, position`, [...ids]);
  for (const h of list) map.set(h.event_id, [...(map.get(h.event_id) ?? []), h.display_name]);
  return map;
}

export interface Viewer {
  /** An active member: may see members-only events. */
  isMember: boolean;
  /** An organizer: may preview drafts in their own chapters. */
  scope: EventScope | null;
  /** The signed-in person, for registering. Absent for calendar apps and shared caches. */
  member?: { id: string; status: string } | null;
}

const RECENT_DAYS = 365;

/** The earliest date the calendar and search show: a year of past events. */
export function recentEventsFrom(now: Date = new Date(), days = RECENT_DAYS): string {
  return new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
}

/** Published and cancelled events on or after `fromDate` (YYYY-MM-DD), oldest first. */
export async function listPublicEvents(viewer: Viewer, fromDate: string): Promise<EventDetail[]> {
  const list = await rows<Row>(
    null,
    `SELECT ${EVENT_COLUMNS} FROM events e
      WHERE e.status IN ('published', 'cancelled') AND (e.visibility = 'public' OR ?) AND e.event_date >= ?
      ORDER BY e.event_date, e.start_time`,
    [viewer.isMember ? 1 : 0, fromDate],
  );
  const hosts = await hostsFor(null, list.map((r) => r.id));
  return list.map((r) => toEventDetail(r, hosts.get(r.id) ?? []));
}

export type EventLookup = { kind: "ok"; event: EventDetail; chapterId: string | null } | { kind: "members_only" } | { kind: "not_found" };

export async function getEventBySlug(slug: string, viewer: Viewer): Promise<EventLookup> {
  const [row] = await rows<Row>(null, `SELECT ${EVENT_COLUMNS} FROM events e WHERE e.slug = ? LIMIT 1`, [slug]);
  if (!row) return { kind: "not_found" };
  const organizer = viewer.scope !== null && canOperateOn(viewer.scope, row.chapter_id);
  if (row.status === "draft" && !organizer) return { kind: "not_found" };
  if (row.visibility === "members" && !viewer.isMember && !organizer) return { kind: "members_only" };
  const hosts = await hostsFor(null, [row.id]);
  // The venue is shown to organizers and to guests with a confirmed place, never to anyone else.
  let reveal = organizer;
  if (!reveal && row.address_visibility === "confirmed" && viewer.member) {
    const [reg] = await rows<RowDataPacket>(null, "SELECT status FROM event_registrations WHERE event_id = ? AND member_id = ?", [row.id, viewer.member.id]);
    reveal = reg?.status === "confirmed";
  }
  return { kind: "ok", event: toEventDetail(row, hosts.get(row.id) ?? [], reveal), chapterId: row.chapter_id };
}

// ---------- Organizer side ----------

export interface ChapterOption { id: string; name: string }

export async function listChaptersForScope(scope: EventScope): Promise<ChapterOption[]> {
  const filter = scopeFilter(scope, "c");
  const list = await rows<RowDataPacket>(null, `SELECT c.id, c.name FROM chapters c WHERE c.status <> 'archived' AND ${filter.sql.replace("c.chapter_id", "c.id")} ORDER BY c.name`, filter.params);
  return list.map((c) => ({ id: c.id, name: c.name }));
}

export interface AdminEventRow {
  id: string;
  slug: string;
  title: string;
  date: string;
  start: string;
  status: EventStatus;
  visibility: string;
  chapterName: string | null;
}

export async function listEventsForScope(scope: EventScope): Promise<AdminEventRow[]> {
  const filter = scopeFilter(scope, "e");
  const list = await rows<RowDataPacket>(
    null,
    `SELECT e.id, e.slug, e.title, DATE_FORMAT(e.event_date, '%Y-%m-%d') AS event_date, TIME_FORMAT(e.start_time, '%H:%i') AS start_time,
            e.status, e.visibility, c.name AS chapter_name
       FROM events e LEFT JOIN chapters c ON c.id = e.chapter_id
      WHERE ${filter.sql}
      ORDER BY e.event_date DESC, e.start_time DESC`,
    filter.params,
  );
  return list.map((r) => ({ id: r.id, slug: r.slug, title: r.title, date: r.event_date, start: r.start_time, status: r.status, visibility: r.visibility, chapterName: r.chapter_name }));
}

export interface EditableEvent { id: string; slug: string; status: EventStatus; sequence: number; values: EventFormValues }

export async function getEventForEdit(scope: EventScope, id: string): Promise<EditableEvent | null> {
  const [row] = await rows<Row>(null, `SELECT ${EVENT_COLUMNS} FROM events e WHERE e.id = ? LIMIT 1`, [id]);
  if (!row || !canOperateOn(scope, row.chapter_id)) return null;
  const [hostMap, questions] = await Promise.all([hostsFor(null, [row.id]), getQuestions(null, row.id)]);
  const hosts = hostMap.get(row.id) ?? [];
  return {
    id: row.id,
    slug: row.slug,
    status: row.status,
    sequence: row.sequence,
    values: {
      chapterId: row.chapter_id ?? "",
      title: row.title,
      category: row.category,
      summary: row.summary,
      description: row.description ?? "",
      date: row.event_date,
      start: row.start_time,
      end: row.end_time ?? "",
      area: row.area,
      venueName: row.venue_name ?? "",
      venueAddress: row.venue_address ?? "",
      mapsUrl: row.maps_url ?? "",
      addressVisibility: row.address_visibility,
      capacity: row.capacity === null ? "" : String(row.capacity),
      registrationMode: row.registration_mode,
      price: row.price_paise ? String(Number(row.price_paise) / 100) : "",
      refundCutoffHours: row.refund_cutoff_hours === null ? (row.price_paise ? "" : "choose") : String(row.refund_cutoff_hours),
      rsvpUrl: row.rsvp_url ?? "",
      visibility: row.visibility,
      hosts,
      questions: questions.map((q) => ({ id: q.id, label: q.label, kind: q.kind, options: q.options, required: q.required })),
    },
  };
}

function checkChapter(scope: EventScope, chapterId: string | null): Result<undefined> | null {
  if (canOperateOn(scope, chapterId)) return null;
  return fail("forbidden", chapterId === null ? "Only Super Admins and network-wide organizers can create events without a chapter." : "You can only manage events in your own chapter.");
}

/** The chapter must exist and not be archived (checked inside the transaction). */
async function checkChapterExists(conn: PoolConnection, chapterId: string | null): Promise<Result<undefined> | null> {
  if (chapterId === null) return null;
  const [row] = await rows<RowDataPacket>(conn, "SELECT status FROM chapters WHERE id = ?", [chapterId]);
  if (!row || row.status === "archived") return fail("invalid", "That chapter isn't available. Choose another.");
  return null;
}

/**
 * Replaces the hosts. New events skip the delete: a DELETE that matches nothing takes a gap lock,
 * and two organizers creating events at once would then deadlock on each other's inserts.
 */
async function writeHosts(conn: PoolConnection, eventId: string, hosts: readonly string[], isNew = false): Promise<void> {
  if (!isNew) await conn.execute("DELETE FROM event_hosts WHERE event_id = ?", [eventId]);
  for (const [i, name] of hosts.entries()) {
    await conn.execute("INSERT INTO event_hosts (event_id, position, display_name) VALUES (?, ?, ?)", [eventId, i, name]);
  }
}

const fieldValues = (input: EventInput) => [
  input.chapterId, input.title, input.category, input.summary, input.description, input.date, input.start, input.end,
  input.area, input.venueName, input.venueAddress, input.mapsUrl, input.addressVisibility, input.capacity,
  input.registrationMode, input.rsvpUrl, input.visibility, input.price, input.refundCutoffHours,
];

const MAX_SLUG_TRIES = 20;



export async function createEvent(scope: EventScope, input: EventInput): Promise<Result<{ id: string; slug: string }>> {
  const denied = checkChapter(scope, input.chapterId);
  if (denied) return denied as Result<{ id: string; slug: string }>;
  const id = randomUUID();
  const base = eventSlug(input.title, input.date);
  for (let n = 1; n <= MAX_SLUG_TRIES; n += 1) {
    const slug = n === 1 ? base : `${base}-${n}`;
    try {
      return await withTx(async (conn) => {
        const missing = await checkChapterExists(conn, input.chapterId);
        if (missing) return missing as Result<{ id: string; slug: string }>;
        await conn.execute(
          `INSERT INTO events (id, chapter_id, title, category, summary, description, event_date, start_time, end_time,
             area, venue_name, venue_address, maps_url, address_visibility, capacity, registration_mode, rsvp_url, visibility,
             price_paise, refund_cutoff_hours, slug, status, created_by, updated_by, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
          [id, ...fieldValues(input), slug, scope.memberId, scope.memberId],
        );
        await writeHosts(conn, id, input.hosts, true);
        const saved = await writeQuestions(conn, id, input.questions);
        if (!saved.ok) return saved as Result<{ id: string; slug: string }>;
        await audit(conn, scope.memberId, "event.created", "event", id, { slug, chapterId: input.chapterId });
        return ok({ id, slug });
      });
    } catch (error) {
      // A taken slug tries the next number; a deadlock the database rolled back is simply retried.
      if (!isDuplicateKey(error) && !isDeadlock(error)) throw error;
    }
  }
  return fail("duplicate", "Too many events share this title and date. Change the title slightly.");
}

interface LockedEventRow { chapterId: string | null; status: EventStatus; sequence: number; whenWhere: string }

async function lockEvent(conn: PoolConnection, scope: EventScope, id: string): Promise<LockedEventRow | Result<never>> {
  const [row] = await rows<RowDataPacket>(
    conn,
    `SELECT chapter_id, status, sequence,
            CONCAT_WS('|', DATE_FORMAT(event_date, '%Y-%m-%d'), TIME_FORMAT(start_time, '%H:%i'), IFNULL(TIME_FORMAT(end_time, '%H:%i'), ''),
                      area, IFNULL(venue_name, ''), IFNULL(venue_address, ''), IFNULL(maps_url, '')) AS when_where
       FROM events WHERE id = ? FOR UPDATE`,
    [id],
  );
  if (!row) return fail("not_found", "That event no longer exists.");
  const denied = checkChapter(scope, row.chapter_id);
  if (denied) return denied as Result<never>;
  return { chapterId: row.chapter_id, status: row.status, sequence: Number(row.sequence), whenWhere: row.when_where };
}

const isFail = (v: unknown): v is Result<never> => typeof v === "object" && v !== null && "ok" in v;

/**
 * Saves the editor. `expectedSequence` is the version the organizer loaded: if someone else
 * changed the event since, nothing is overwritten and they're asked to reload.
 */
export async function updateEvent(scope: EventScope, id: string, input: EventInput, expectedSequence: number): Promise<Result<{ sequence: number; questions: Question[] }>> {
  return withTx(async (conn) => {
    const current = await lockEvent(conn, scope, id);
    if (isFail(current)) return current;
    if (current.status === "cancelled") return fail("invalid_state", "Cancelled events can't be edited.");
    if (current.sequence !== expectedSequence) return fail("invalid_state", "Someone changed this event after you opened it. Reload the page to see their changes, then edit again.");
    // Moving an event to another chapter needs rights in that chapter too.
    const denied = checkChapter(scope, input.chapterId);
    if (denied) return denied as Result<never>;
    const missing = await checkChapterExists(conn, input.chapterId);
    if (missing) return missing as Result<never>;
    // The price can't change once anyone has started paying: their order is for the old amount.
    const [priceRow] = await rows<RowDataPacket>(conn,
      `SELECT e.price_paise,
              (SELECT COUNT(*) FROM event_orders o WHERE o.event_id = e.id AND o.status NOT IN ('failed', 'abandoned'))
            + (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.status = 'awaiting_payment') AS in_play
         FROM events e WHERE e.id = ?`, [id]);
    if (Number(priceRow?.in_play ?? 0) > 0 && (priceRow.price_paise === null ? null : Number(priceRow.price_paise)) !== input.price) {
      return fail("invalid", "Guests have paid, are paying, or hold a seat at this price, so it can't change. Create a new event for a different price.");
    }
    const confirmed = await confirmedCount(conn, id);
    if (input.capacity !== null && input.capacity < confirmed) {
      return fail("invalid", `${confirmed} guests are already confirmed. Set the capacity to at least ${confirmed}, or remove guests first.`);
    }
    await conn.execute(
      `UPDATE events SET chapter_id = ?, title = ?, category = ?, summary = ?, description = ?, event_date = ?, start_time = ?, end_time = ?,
         area = ?, venue_name = ?, venue_address = ?, maps_url = ?, address_visibility = ?, capacity = ?, registration_mode = ?, rsvp_url = ?,
         visibility = ?, price_paise = ?, refund_cutoff_hours = ?, sequence = sequence + 1, updated_by = ?, updated_at = UTC_TIMESTAMP()
       WHERE id = ?`,
      [...fieldValues(input), scope.memberId, id],
    );
    await writeHosts(conn, id, input.hosts);
    const saved = await writeQuestions(conn, id, input.questions);
    if (!saved.ok) return saved as Result<never>;
    await audit(conn, scope.memberId, "event.updated", "event", id, { status: current.status });
    // Guests hear about a new date, time or place (not about wording changes).
    const whenWhere = [input.date, input.start, input.end ?? "", input.area, input.venueName ?? "", input.venueAddress ?? "", input.mapsUrl ?? ""].join("|");
    if (current.status === "published" && whenWhere !== current.whenWhere) await notifyGuests(conn, id, "event_changed", `changed:${id}:${current.sequence + 1}`);
    // More seats (or no limit any more) lets people move up from the waitlist.
    if (current.status === "published" && `${input.date}T${input.start}` > istNowKey(new Date())) await promoteWaitlist(conn, id, input.capacity, scope.memberId);
    return ok({ sequence: current.sequence + 1, questions: saved.data });
  });
}

export type StatusChange = "publish" | "unpublish" | "cancel";

const TRANSITIONS: Record<StatusChange, { from: EventStatus[]; to: EventStatus }> = {
  publish: { from: ["draft"], to: "published" },
  unpublish: { from: ["published"], to: "draft" },
  cancel: { from: ["published"], to: "cancelled" },
};

export async function changeEventStatus(scope: EventScope, id: string, change: StatusChange): Promise<Result<undefined>> {
  const rule = TRANSITIONS[change];
  return withTx(async (conn) => {
    const current = await lockEvent(conn, scope, id);
    if (isFail(current)) return current;
    if (!rule.from.includes(current.status)) return fail("invalid_state", `A ${current.status} event can't be changed that way.`);
    if (change === "unpublish") {
      const [active] = await rows<RowDataPacket>(conn, "SELECT COUNT(*) AS n FROM event_registrations WHERE event_id = ? AND status IN ('pending', 'awaiting_payment', 'confirmed', 'waitlisted')", [id]);
      if (Number(active?.n ?? 0) > 0) return fail("invalid_state", "People have registered, so it can't go back to draft. Cancel the event instead.");
    }
    await conn.execute(
      `UPDATE events SET status = ?, sequence = sequence + 1, updated_by = ?, updated_at = UTC_TIMESTAMP(),
         published_at = IF(? = 'published', COALESCE(published_at, UTC_TIMESTAMP()), published_at),
         cancelled_at = IF(? = 'cancelled', UTC_TIMESTAMP(), cancelled_at)
       WHERE id = ?`,
      [rule.to, scope.memberId, rule.to, rule.to, id],
    );
    await audit(conn, scope.memberId, `event.${change === "unpublish" ? "unpublished" : change === "cancel" ? "cancelled" : "published"}`, "event", id, { from: current.status });
    if (change === "cancel") {
      await notifyGuests(conn, id, "event_cancelled", `cancelled:${id}`);
      await refundEvent(conn, id); // everyone who paid gets their money back in full
    }
    return ok(undefined);
  });
}
