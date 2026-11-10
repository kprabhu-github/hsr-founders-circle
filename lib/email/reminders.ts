import "server-only";
import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { rows, withTx } from "../circle-connect/db.ts";
import { queueEventEmail } from "./outbox.ts";

// Event reminders, queued by the cron. A guest gets at most one of each, thanks to the dedupe key:
//  - "Tomorrow": when the event is 3 to 24 hours away (so a late sign-up isn't sent both at once);
//  - "Starting soon": when it's up to 2 hours 15 minutes away (the cron runs every 15 minutes).
// Only confirmed guests of published events who haven't switched reminders off. The key includes the
// start time, so a rescheduled event gets fresh reminders for its new date.

const IST_MINUTES = 330;

const WINDOWS = [
  { kind: "reminder_24h" as const, key: "remind24", fromMinutes: 180, toMinutes: 24 * 60 },
  { kind: "reminder_2h" as const, key: "remind2", fromMinutes: 0, toMinutes: 135 },
];

export async function queueReminders(): Promise<number> {
  let queued = 0;
  for (const w of WINDOWS) {
    const due = await rows<RowDataPacket>(
      null,
      `SELECT r.id AS registration_id, r.member_id, e.id AS event_id,
              CONCAT(DATE_FORMAT(e.event_date, '%Y%m%d'), TIME_FORMAT(e.start_time, '%H%i')) AS start_key,
              TIMESTAMP(e.event_date, e.start_time) - INTERVAL ${IST_MINUTES} MINUTE AS starts_utc
         FROM event_registrations r
         JOIN events e ON e.id = r.event_id
         LEFT JOIN member_email_preferences p ON p.member_id = r.member_id
         LEFT JOIN email_outbox o ON o.dedupe_key = CONCAT(?, ':', r.id, ':', DATE_FORMAT(e.event_date, '%Y%m%d'), TIME_FORMAT(e.start_time, '%H%i'))
        WHERE r.status = 'confirmed' AND e.status = 'published'
          AND (p.event_reminders IS NULL OR p.event_reminders = 1)
          AND o.id IS NULL
          AND TIMESTAMP(e.event_date, e.start_time) - INTERVAL ${IST_MINUTES} MINUTE > UTC_TIMESTAMP() + INTERVAL ${w.fromMinutes} MINUTE
          AND TIMESTAMP(e.event_date, e.start_time) - INTERVAL ${IST_MINUTES} MINUTE <= UTC_TIMESTAMP() + INTERVAL ${w.toMinutes} MINUTE
        LIMIT 500`,
      [w.key],
    );
    for (const d of due) {
      const added = await withTx((conn) => queueEventEmail(conn, {
        kind: w.kind, memberId: d.member_id, eventId: d.event_id, dedupeKey: `${w.key}:${d.registration_id}:${d.start_key}`, confirmed: true,
        unsubscribe: { kind: "reminders", id: d.member_id }, expiresAt: new Date(d.starts_utc),
      }));
      if (added) queued += 1;
    }
  }
  return queued;
}

/** Turns a member's reminder emails on or off. False if there's no such member. */
export async function setReminderPreference(memberId: string, on: boolean): Promise<boolean> {
  return withTx(async (conn) => {
    const [exists] = await rows<RowDataPacket>(conn, "SELECT m.id, p.event_reminders FROM member_accounts m LEFT JOIN member_email_preferences p ON p.member_id = m.id WHERE m.id = ?", [memberId]);
    if (!exists) return false;
    const current = exists.event_reminders === null || exists.event_reminders === undefined ? true : Boolean(exists.event_reminders);
    if (current === on) return true; // unchanged: no new consent row
    await conn.execute(
      `INSERT INTO member_email_preferences (member_id, event_reminders, updated_at) VALUES (?, ?, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE event_reminders = VALUES(event_reminders), updated_at = UTC_TIMESTAMP()`,
      [memberId, on ? 1 : 0],
    );
    await conn.execute("INSERT INTO consent_log (id, member_id, purpose, granted, policy_version, context_id) VALUES (?, ?, 'event_reminders', ?, 'events-2026-11', NULL)",
      [randomUUID(), memberId, on ? 1 : 0]);
    return true;
  });
}

export async function getReminderPreference(memberId: string): Promise<boolean> {
  const [row] = await rows<RowDataPacket>(null, "SELECT event_reminders FROM member_email_preferences WHERE member_id = ?", [memberId]);
  return row ? Boolean(row.event_reminders) : true;
}

/** Stops organizer updates for one registration (from the link in an update email). */
export async function stopUpdates(registrationId: string): Promise<boolean> {
  return withTx(async (conn) => {
    const [reg] = await rows<RowDataPacket>(conn, "SELECT member_id, event_id, updates_opt_in FROM event_registrations WHERE id = ?", [registrationId]);
    if (!reg) return false;
    if (Number(reg.updates_opt_in) === 0) return true; // already off: nothing to record again
    await conn.execute("UPDATE event_registrations SET updates_opt_in = 0, updated_at = UTC_TIMESTAMP() WHERE id = ?", [registrationId]);
    await conn.execute("INSERT INTO consent_log (id, member_id, purpose, granted, policy_version, context_id) VALUES (?, ?, 'event_updates', 0, 'events-2026-11', ?)",
      [randomUUID(), reg.member_id, reg.event_id]);
    return true;
  });
}
