"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Search, X } from "lucide-react";
import { DEFAULT_FILTERS, closingSoon, daysUntil, filterFunders, sectorOptions, sortFunders, type FunderFilters } from "@/lib/funding/filter";
import { STAGE_LABELS, TYPE_LABELS, type Funder, type FunderType, type Stage } from "@/lib/funding/types";
import { FunderCard, formatDeadline } from "./FunderCard";
import Link from "next/link";

const TYPES = Object.keys(TYPE_LABELS) as FunderType[];
const STAGES = Object.keys(STAGE_LABELS) as Stage[];
const KEYS = Object.keys(DEFAULT_FILTERS) as (keyof FunderFilters)[];
const PAGE_SIZE = 24;

/** Filters live in the URL so a filtered view can be shared. Unknown values are ignored. */
function readFilters(search: string, sectors: string[]): FunderFilters {
  const p = new URLSearchParams(search);
  const pick = <T extends string>(key: string, allowed: readonly T[], fallback: T): T => {
    const v = p.get(key);
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
  };
  return {
    type: pick("type", [...TYPES, "all"] as const, "all"),
    stage: pick("stage", [...STAGES, "all"] as const, "all"),
    sector: pick("sector", [...sectors, "all"], "all"),
    status: pick("status", ["all", "open", "closing-soon"] as const, "all"),
    location: pick("location", ["all", "india", "global"] as const, "all"),
    query: (p.get("q") ?? "").slice(0, 80),
  };
}

function writeFilters(filters: FunderFilters) {
  const p = new URLSearchParams();
  for (const k of KEYS) {
    const v = filters[k];
    if (v && v !== DEFAULT_FILTERS[k]) p.set(k === "query" ? "q" : k, v);
  }
  const qs = p.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
}

export default function FundingDirectory({ funders, todayIso }: { funders: Funder[]; todayIso: string }) {
  const today = useMemo(() => new Date(`${todayIso}T12:00:00`), [todayIso]);
  const sectors = useMemo(() => sectorOptions(funders), [funders]);
  const [filters, setFilters] = useState<FunderFilters>(DEFAULT_FILTERS);
  const [hydrated, setHydrated] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Restore filters from the URL once, after the first render, so server and client HTML match.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    setFilters(readFilters(window.location.search, sectors));
    setHydrated(true);
  }, [sectors]);

  useEffect(() => {
    if (hydrated) writeFilters(filters);
  }, [filters, hydrated]);

  const set = <K extends keyof FunderFilters>(key: K, value: FunderFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setVisible(PAGE_SIZE);
  };
  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setVisible(PAGE_SIZE);
  };
  const results = sortFunders(filterFunders(funders, filters, today), today);
  const soon = closingSoon(funders, today);
  const isFiltered = KEYS.some((k) => filters[k] !== DEFAULT_FILTERS[k]);

  return (
    <div className="funding">
      {soon.length > 0 && (
        <section className="closing-soon" aria-labelledby="closing-soon-heading">
          <h2 id="closing-soon-heading"><CalendarClock size={18} aria-hidden="true" /> Closing in the next 30 days</h2>
          <ol>
            {soon.map((f) => {
              const days = daysUntil(f.deadline, today) ?? 0;
              return (
                <li key={f.slug}>
                  <Link href={`/resources/funding/${f.slug}`}>
                    <span className="closing-days"><strong>{days}</strong> {days === 1 ? "day" : "days"}</span>
                    <span className="closing-name">{f.name}</span>
                    <span className="closing-date">Closes {formatDeadline(f.deadline!)}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="funding-controls">
        <div className="funding-tabs" role="group" aria-label="Funder type">
          <button type="button" aria-pressed={filters.type === "all"} onClick={() => set("type", "all")}>All <span>{funders.length}</span></button>
          {TYPES.map((t) => {
            const n = funders.filter((f) => f.type === t).length;
            return n > 0 && <button key={t} type="button" aria-pressed={filters.type === t} onClick={() => set("type", t)}>{TYPE_LABELS[t]} <span>{n}</span></button>;
          })}
        </div>
        <div className="funding-filters">
          <label className="funding-search">
            <Search size={16} aria-hidden="true" />
            <span className="visually-hidden">Search funders</span>
            <input type="search" value={filters.query} maxLength={80} onChange={(e) => set("query", e.target.value)} placeholder="Search by name, sector or city" />
          </label>
          <label>Stage
            <select value={filters.stage} onChange={(e) => set("stage", e.target.value as FunderFilters["stage"])}>
              <option value="all">Any stage</option>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
            </select>
          </label>
          <label>Sector
            <select value={filters.sector} onChange={(e) => set("sector", e.target.value)}>
              <option value="all">Any sector</option>
              {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label>Status
            <select value={filters.status} onChange={(e) => set("status", e.target.value as FunderFilters["status"])}>
              <option value="all">Any status</option>
              <option value="open">Open now</option>
              <option value="closing-soon">Closing soon</option>
            </select>
          </label>
          <label>Where
            <select value={filters.location} onChange={(e) => set("location", e.target.value as FunderFilters["location"])}>
              <option value="all">India and global</option>
              <option value="india">India</option>
              <option value="global">Global</option>
            </select>
          </label>
        </div>
        <div className="funding-count" aria-live="polite">
          <span>{results.length} of {funders.length} funders</span>
          {isFiltered && <button type="button" className="funding-clear" onClick={clearFilters}><X size={14} aria-hidden="true" /> Clear filters</button>}
        </div>
      </div>

      {results.length > 0 ? (
        <>
          <div className="funder-grid">{results.slice(0, visible).map((f) => <FunderCard key={f.slug} funder={f} today={today} />)}</div>
          {results.length > visible && (
            <div className="funding-more">
              <button type="button" className="button button-light" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Show {Math.min(PAGE_SIZE, results.length - visible)} more <span>· {results.length - visible} left</span>
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="funding-empty">No funders match these filters. Try fewer filters or a broader search.</p>
      )}
    </div>
  );
}
