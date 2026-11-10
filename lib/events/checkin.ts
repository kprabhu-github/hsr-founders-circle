// Check-in rules. Pure, so they run in the browser scanner and on the server alike, and are unit-tested.
import { TICKET_ALPHABET } from "./ticket-alphabet.ts";

const TICKET_LENGTH = 10;
const OPENS_BEFORE_MINUTES = 6 * 60; // the door list opens six hours before the start
const CLOSES_AFTER_MINUTES = 12 * 60; // and closes twelve hours after it

/** The link inside each QR code. Scanned with a normal camera app, it opens the organizer's check-in page. */
export function ticketUrl(siteUrl: string, code: string): string {
  return `${siteUrl}/checkin/${code}`;
}

/**
 * A ticket code from whatever was scanned or typed: the QR link, or the code read out loud
 * (any case, with spaces or dashes). Null when it can't be a ticket.
 */
export function parseTicketInput(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let text = raw.trim();
  if (text.length > 300) return null;
  const fromUrl = text.match(/\/checkin\/([A-Za-z0-9-]+)\/?(?:[?#].*)?$/);
  if (fromUrl) text = fromUrl[1];
  const code = text.toUpperCase().replace(/[\s-]/g, "");
  if (code.length !== TICKET_LENGTH) return null;
  return [...code].every((ch) => TICKET_ALPHABET.includes(ch)) ? code : null;
}

/** "ABCD-EFGH-JK" style grouping, easier to read out at the door. */
export function formatTicketCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`;
}

function minutes(key: string): number {
  const [date, time] = key.split("T");
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) / 60_000;
}

export type WindowState = "open" | "too_early" | "closed";

/** Keys are "YYYY-MM-DDTHH:mm" in IST, like istNowKey(). */
export function checkInWindow(startKey: string, nowKey: string): WindowState {
  const diff = minutes(nowKey) - minutes(startKey);
  if (diff < -OPENS_BEFORE_MINUTES) return "too_early";
  if (diff > CLOSES_AFTER_MINUTES) return "closed";
  return "open";
}

export const WINDOW_MESSAGE: Record<Exclude<WindowState, "open">, string> = {
  too_early: "Check-in opens six hours before the event starts.",
  closed: "Check-in for this event has closed.",
};
