// Pure calendar helpers for Circle events. Everything works on IST date/time strings,
// so results don't depend on the visitor's or the server's time zone.
import type { CircleEvent, EventCategory } from "./types.ts";

export const EVENT_TIME_ZONE = "Asia/Kolkata";
const GRID_CELLS = 42; // 6 weeks, Monday first

export type Period = "upcoming" | "past";
export type MonthRef = { year: number; month: number }; // month: 0–11
export type DayGroup = { date: string; events: CircleEvent[] };
export type GridCell = { date: string; inMonth: boolean };

/** Events a visitor may see. Samples only appear when `showSamples` is true. */
export function visibleEvents(events: readonly CircleEvent[], showSamples: boolean): CircleEvent[] {
  return events.filter((e) => e.status === "published" || (showSamples && e.status === "sample"));
}

/** The current moment in Bengaluru as "YYYY-MM-DDTHH:mm". */
export function istNowKey(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

const startKey = (e: CircleEvent) => `${e.date}T${e.start}`;
const endKey = (e: CircleEvent) => `${e.date}T${e.end ?? e.start}`;

/**
 * Upcoming events run soonest first; an event stays upcoming until it ends.
 * Past events run newest day first, but in time order within a day.
 */
export function splitByPeriod(events: readonly CircleEvent[], nowKey: string): Record<Period, CircleEvent[]> {
  const upcoming = events.filter((e) => endKey(e) >= nowKey).toSorted((a, b) => startKey(a).localeCompare(startKey(b)));
  const past = events.filter((e) => endKey(e) < nowKey).toSorted((a, b) => b.date.localeCompare(a.date) || a.start.localeCompare(b.start));
  return { upcoming, past };
}

/** Consecutive events on the same date, keeping the given order. */
export function groupByDate(events: readonly CircleEvent[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const e of events) {
    const last = groups.at(-1);
    if (last?.date === e.date) groups[groups.length - 1] = { ...last, events: [...last.events, e] };
    else groups.push({ date: e.date, events: [e] });
  }
  return groups;
}

export function filterEvents(events: readonly CircleEvent[], category: EventCategory | null, day: string | null): CircleEvent[] {
  return events.filter((e) => (!category || e.category === category) && (!day || e.date === day));
}

const pad = (n: number) => String(n).padStart(2, "0");
const isoDate = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const parseDate = (date: string) => new Date(`${date}T00:00:00Z`);

/** 42 days covering the month, starting on the Monday on or before the 1st. */
export function monthGrid({ year, month }: MonthRef): GridCell[] {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
  return Array.from({ length: GRID_CELLS }, (_, i) => {
    const d = new Date(Date.UTC(year, month, 1 - offset + i));
    return { date: isoDate(d), inMonth: d.getUTCMonth() === month };
  });
}

export function shiftMonth({ year, month }: MonthRef, delta: number): MonthRef {
  const d = new Date(Date.UTC(year, month + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

export function monthOf(date: string): MonthRef {
  const d = parseDate(date);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

export function formatMonth({ year, month }: MonthRef): string {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month, 1)));
}

/** { day: "21 Nov", weekday: "Saturday" } */
export function formatDay(date: string): { day: string; weekday: string } {
  const d = parseDate(date);
  return {
    day: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(d),
    weekday: new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" }).format(d),
  };
}

/** "19:00" → "7:00 pm" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "am" : "pm"}`;
}

export function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && isoDate(parseDate(value)) === value;
}
