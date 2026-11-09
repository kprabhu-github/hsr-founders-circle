"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  filterEvents, formatDay, formatMonth, groupByDate, isValidDate, istNowKey, monthOf, shiftMonth, splitByPeriod,
  type MonthRef, type Period,
} from "@/lib/events/calendar";
import { EVENT_CATEGORIES, type CircleEvent, type EventCategory } from "@/lib/events/types";
import Illustration from "@/components/Illustration";
import EventTimeline from "./EventTimeline";
import MonthCalendar from "./MonthCalendar";

type Props = { events: CircleEvent[]; initialNowKey: string };
type View = { period: Period; category: EventCategory | null; day: string | null };

const isCategory = (v: string | null): v is EventCategory => !!v && Object.hasOwn(EVENT_CATEGORIES, v);

function readView(search: string): View {
  const p = new URLSearchParams(search);
  const day = p.get("day");
  const category = p.get("category");
  return {
    period: p.get("period") === "past" ? "past" : "upcoming",
    category: isCategory(category) ? category : null,
    day: day && isValidDate(day) ? day : null,
  };
}

function writeView({ period, category, day }: View) {
  const p = new URLSearchParams();
  if (period === "past") p.set("period", "past");
  if (category) p.set("category", category);
  if (day) p.set("day", day);
  const qs = p.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
}

/** Upcoming / past event calendar: a date-grouped timeline beside a month picker. */
export default function EventCalendar({ events, initialNowKey }: Props) {
  const [nowKey, setNowKey] = useState(initialNowKey);
  const [view, setView] = useState<View>({ period: "upcoming", category: null, day: null });
  const [month, setMonth] = useState<MonthRef>(monthOf(initialNowKey.slice(0, 10)));

  // Sync the clock and URL filters once, after the first render, so server and client HTML match.
  useEffect(() => {
    const now = istNowKey(new Date());
    const fromUrl = readView(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the clock and URL after hydration
    setNowKey(now);
    setView(fromUrl);
    setMonth(monthOf(fromUrl.day ?? now.slice(0, 10)));
  }, []);

  const periods = useMemo(() => splitByPeriod(events, nowKey), [events, nowKey]);
  const shown = filterEvents(periods[view.period], view.category, view.day);
  const groups = groupByDate(shown);
  const isFiltered = Boolean(view.category || view.day);

  const update = (next: Partial<View>) => {
    const merged = { ...view, ...next };
    setView(merged);
    writeView(merged);
  };

  const pickDay = (date: string) => {
    if (view.day === date) return update({ day: null });
    const period: Period = periods.upcoming.some((e) => e.date === date) ? "upcoming" : "past";
    update({ day: date, period, category: null });
  };

  return (
    <section className="ecal" aria-labelledby="ecal-heading">
      <div className="ecal-main">
        <div className="ecal-head">
          <h2 id="ecal-heading">Events</h2>
          <div className="ecal-period" role="tablist" aria-label="Show events">
            {(["upcoming", "past"] as const).map((p) => (
              <button key={p} role="tab" aria-selected={view.period === p} className={view.period === p ? "active" : ""} onClick={() => update({ period: p, day: null })}>
                {p === "upcoming" ? `Upcoming (${periods.upcoming.length})` : `Past (${periods.past.length})`}
              </button>
            ))}
          </div>
        </div>
        <div className="ecal-chips" role="group" aria-label="Filter by format">
          <button className={!view.category ? "active" : ""} aria-pressed={!view.category} onClick={() => update({ category: null })}>All formats</button>
          {(Object.keys(EVENT_CATEGORIES) as EventCategory[]).map((c) => (
            <button key={c} className={view.category === c ? "active" : ""} aria-pressed={view.category === c} onClick={() => update({ category: view.category === c ? null : c })}>
              {EVENT_CATEGORIES[c]}
            </button>
          ))}
        </div>
        {view.day && (
          <p className="ecal-dayfilter">
            Showing {formatDay(view.day).weekday} {formatDay(view.day).day}
            <button onClick={() => update({ day: null })}><X size={14} aria-hidden="true" /> Show all dates</button>
          </p>
        )}
        {groups.length ? (
          <EventTimeline groups={groups} isPast={view.period === "past"} />
        ) : (
          <div className="ecal-empty">
            <Illustration name="calendar" className="ecal-empty-art" />
            {isFiltered ? (
              <>
                <strong>No events match these filters</strong>
                <p>Try another format or date.</p>
                <button className="button button-light" onClick={() => update({ category: null, day: null })}>Show all {view.period} events</button>
              </>
            ) : (
              <>
                <strong>{view.period === "upcoming" ? "No upcoming events yet" : "No past events yet"}</strong>
                <p>{view.period === "upcoming" ? "New gatherings are shared with members first." : "Recaps of past gatherings will appear here."}</p>
                {view.period === "upcoming" && <Link href="/join" className="button button-red">Join the Circle</Link>}
              </>
            )}
          </div>
        )}
      </div>
      <aside className="ecal-side" aria-label="Month calendar">
        <div className="ecal-month-head">
          <strong>{formatMonth(month)}</strong>
          <div>
            <button aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <MonthCalendar month={month} events={events} today={nowKey.slice(0, 10)} selected={view.day} onPick={pickDay} />
      </aside>
    </section>
  );
}
