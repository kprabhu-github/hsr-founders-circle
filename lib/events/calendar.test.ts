import { test } from "node:test";
import assert from "node:assert/strict";
import {
  filterEvents, formatDay, formatMonth, formatTime, groupByDate, isValidDate, istNowKey,
  monthGrid, monthOf, shiftMonth, splitByPeriod, visibleEvents,
} from "./calendar.ts";
import { EVENTS } from "./events.ts";
import { EVENT_CATEGORIES, type CircleEvent } from "./types.ts";

const e = (over: Partial<CircleEvent>): CircleEvent => ({
  slug: "x", title: "X", category: "breakfast", date: "2026-11-09", start: "08:00", end: "10:00", summary: "",
  area: "HSR Layout", venue: null, hosts: [], rsvpUrl: null, image: null, status: "published", ...over,
});

test("samples only show in preview mode", () => {
  const all = [e({ slug: "a" }), e({ slug: "b", status: "sample" })];
  assert.deepEqual(visibleEvents(all, false).map((x) => x.slug), ["a"]);
  assert.deepEqual(visibleEvents(all, true).map((x) => x.slug), ["a", "b"]);
});

test("istNowKey converts to Bengaluru time", () => {
  assert.equal(istNowKey(new Date("2026-11-09T20:00:00Z")), "2026-11-10T01:30");
  assert.equal(istNowKey(new Date("2026-11-09T00:00:00Z")), "2026-11-09T05:30");
});

test("an event stays upcoming until it ends; lists sort soonest and newest first", () => {
  const all = [
    e({ slug: "running", date: "2026-11-09", start: "08:00", end: "10:00" }),
    e({ slug: "later", date: "2026-12-01" }),
    e({ slug: "soon", date: "2026-11-20" }),
    e({ slug: "old", date: "2026-10-01" }),
    e({ slug: "older", date: "2026-09-01" }),
    e({ slug: "no-end", date: "2026-11-09", start: "07:00", end: null }),
  ];
  const { upcoming, past } = splitByPeriod(all, "2026-11-09T09:00");
  assert.deepEqual(upcoming.map((x) => x.slug), ["running", "soon", "later"]);
  assert.deepEqual(past.map((x) => x.slug), ["no-end", "old", "older"]);
  const sameDay = splitByPeriod([e({ slug: "evening", date: "2026-10-24", start: "19:00", end: null }), e({ slug: "morning", date: "2026-10-24", start: "08:30" })], "2026-11-09T09:00");
  assert.deepEqual(sameDay.past.map((x) => x.slug), ["morning", "evening"], "time order within a past day");
});

test("groupByDate merges consecutive same-day events", () => {
  const groups = groupByDate([e({ slug: "a", date: "2026-10-24" }), e({ slug: "b", date: "2026-10-24" }), e({ slug: "c", date: "2026-10-01" })]);
  assert.deepEqual(groups.map((g) => [g.date, g.events.map((x) => x.slug)]), [["2026-10-24", ["a", "b"]], ["2026-10-01", ["c"]]]);
});

test("filterEvents by category and day", () => {
  const all = [e({ slug: "a", category: "workshop" }), e({ slug: "b", date: "2026-11-10" })];
  assert.deepEqual(filterEvents(all, "workshop", null).map((x) => x.slug), ["a"]);
  assert.deepEqual(filterEvents(all, null, "2026-11-10").map((x) => x.slug), ["b"]);
  assert.equal(filterEvents(all, null, null).length, 2);
});

test("monthGrid starts on Monday and covers six weeks", () => {
  const nov = monthGrid({ year: 2026, month: 10 });
  assert.equal(nov.length, 42);
  assert.equal(nov[0].date, "2026-10-26", "1 Nov 2026 is a Sunday, so the grid starts Monday 26 Oct");
  assert.equal(nov.filter((c) => c.inMonth).length, 30);
  assert.equal(monthGrid({ year: 2026, month: 5 })[0].date, "2026-06-01", "June 2026 starts on a Monday");
});

test("month navigation crosses years", () => {
  assert.deepEqual(shiftMonth({ year: 2026, month: 11 }, 1), { year: 2027, month: 0 });
  assert.deepEqual(shiftMonth({ year: 2026, month: 0 }, -1), { year: 2025, month: 11 });
  assert.deepEqual(monthOf("2026-11-21"), { year: 2026, month: 10 });
});

test("formatting", () => {
  assert.equal(formatMonth({ year: 2026, month: 10 }), "November 2026");
  assert.deepEqual(formatDay("2026-11-21"), { day: "21 Nov", weekday: "Saturday" });
  assert.equal(formatTime("19:00"), "7:00 pm");
  assert.equal(formatTime("08:30"), "8:30 am");
  assert.equal(formatTime("00:05"), "12:05 am");
  assert.equal(formatTime("12:00"), "12:00 pm");
  assert.ok(isValidDate("2026-02-28"));
  assert.ok(!isValidDate("2026-02-30"));
  assert.ok(!isValidDate("21-11-2026"));
});

test("event data is well formed", () => {
  const slugs = new Set<string>();
  for (const ev of EVENTS) {
    assert.match(ev.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, ev.slug);
    assert.ok(!slugs.has(ev.slug), `duplicate slug ${ev.slug}`);
    slugs.add(ev.slug);
    assert.ok(isValidDate(ev.date), `${ev.slug} date`);
    assert.match(ev.start, /^([01]\d|2[0-3]):[0-5]\d$/, `${ev.slug} start`);
    if (ev.end) assert.ok(ev.end > ev.start, `${ev.slug} ends after it starts`);
    assert.ok(ev.category in EVENT_CATEGORIES, `${ev.slug} category`);
    if (ev.rsvpUrl) assert.match(ev.rsvpUrl, /^https:\/\//, `${ev.slug} rsvpUrl`);
    if (ev.status === "sample") assert.equal(ev.rsvpUrl, null, "samples never take registrations");
  }
});
