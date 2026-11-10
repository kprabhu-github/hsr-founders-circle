// iCalendar (RFC 5545) files for "Add to calendar" and the subscribable /events.ics feed.
// Pure: times are converted from IST (UTC+5:30, no daylight saving) to UTC, so every calendar
// app shows the right local time without needing a VTIMEZONE block.
import type { EventDetail } from "./types.ts";

const IST_OFFSET_MINUTES = 330;
const DEFAULT_LENGTH_MINUTES = 120; // when the organizer gave no end time
const UID_DOMAIN = "foundercircle.org.in";

const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-11-21" + "18:30" (IST) → "20261121T130000Z" */
export function istToUtcStamp(date: string, time: string, addMinutes = 0): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d, hh, mm) - IST_OFFSET_MINUTES * 60_000 + addMinutes * 60_000);
  return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00Z`;
}

const utcStamp = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

/** Escapes text values: backslash, semicolon, comma and newlines. */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "");
}

/** Folds lines longer than 75 octets, never splitting a multi-byte character. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const n = encoder.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (size + n > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += ch;
    size += n;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

function location(e: EventDetail): string {
  return [e.venue, e.address, e.area].filter(Boolean).join(", ");
}

function eventLines(e: EventDetail, siteUrl: string, now: Date): string[] {
  const url = `${siteUrl}/events/${e.slug}`;
  const end = e.end ? istToUtcStamp(e.date, e.end) : istToUtcStamp(e.date, e.start, DEFAULT_LENGTH_MINUTES);
  const venueNote = e.addressVisibility === "confirmed" && !e.address ? "\n\nThe exact venue is shared with confirmed guests." : "";
  return [
    "BEGIN:VEVENT",
    `UID:${e.id}@${UID_DOMAIN}`,
    `DTSTAMP:${utcStamp(now)}`,
    `LAST-MODIFIED:${utcStamp(e.updatedAt)}`,
    `SEQUENCE:${e.sequence}`,
    `DTSTART:${istToUtcStamp(e.date, e.start)}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeText(e.cancelled ? `Cancelled: ${e.title}` : e.title)}`,
    `DESCRIPTION:${escapeText(`${e.summary}${venueNote}\n\n${url}`)}`,
    `LOCATION:${escapeText(location(e))}`,
    `URL:${url}`,
    `STATUS:${e.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
  ];
}

export function buildCalendar(events: readonly EventDetail[], options: { siteUrl: string; name: string; now?: Date }): string {
  const now = options.now ?? new Date();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Founder Circle//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(options.name)}`,
    "X-WR-TIMEZONE:Asia/Kolkata",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    ...events.flatMap((e) => eventLines(e, options.siteUrl, now)),
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

/** Google Calendar "add event" link, for people who don't download .ics files. */
export function googleCalendarUrl(e: EventDetail, siteUrl: string): string {
  const end = e.end ? istToUtcStamp(e.date, e.end) : istToUtcStamp(e.date, e.start, DEFAULT_LENGTH_MINUTES);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${istToUtcStamp(e.date, e.start)}/${end}`,
    details: `${e.summary}\n\n${siteUrl}/events/${e.slug}`,
    location: location(e),
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
