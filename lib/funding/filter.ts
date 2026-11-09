// Pure filtering, sorting and deadline logic for the funding directory.
import type { Applications, Funder, FunderType, Stage } from "./types.ts";

export interface FunderFilters {
  type: FunderType | "all";
  stage: Stage | "all";
  sector: string | "all";
  status: "all" | "open" | "closing-soon";
  location: "all" | "india" | "global";
  query: string;
}

export const DEFAULT_FILTERS: FunderFilters = { type: "all", stage: "all", sector: "all", status: "all", location: "all", query: "" };

export const CLOSING_SOON_DAYS = 30;
const DAY_MS = 86_400_000;

/** Whole days from `today` to the deadline (0 = today). Null when there's no deadline. */
export function daysUntil(deadline: string | null, today: Date): number | null {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null;
  const end = new Date(`${deadline}T23:59:59`);
  if (Number.isNaN(end.getTime())) return null;
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.floor((end.getTime() - startOfToday.getTime()) / DAY_MS);
}

export type LiveStatus = "closing-soon" | "open" | "rolling" | "closed" | "unknown";

/** Status as of `today`: a printed deadline that has passed counts as closed. */
export function liveStatus(f: Funder, today: Date): LiveStatus {
  const days = daysUntil(f.deadline, today);
  if (days !== null) {
    if (days < 0) return "closed";
    return days <= CLOSING_SOON_DAYS ? "closing-soon" : "open";
  }
  const map: Record<Applications, LiveStatus> = { rolling: "rolling", cohort: "unknown", closed: "closed", unknown: "unknown" };
  return map[f.applications];
}

const isOpen = (s: LiveStatus) => s === "open" || s === "closing-soon" || s === "rolling";

function matchesQuery(f: Funder, q: string): boolean {
  if (!q) return true;
  const hay = `${f.name} ${f.summary} ${f.sectors.join(" ")} ${f.city ?? ""}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((word) => hay.includes(word));
}

export function filterFunders(funders: Funder[], filters: FunderFilters, today: Date): Funder[] {
  return funders.filter((f) => {
    if (filters.type !== "all" && f.type !== filters.type) return false;
    if (filters.stage !== "all" && !f.stages.includes(filters.stage)) return false;
    if (filters.sector !== "all" && !f.sectors.includes(filters.sector)) return false;
    if (filters.location !== "all" && f.location !== filters.location) return false;
    const s = liveStatus(f, today);
    if (filters.status === "open" && !isOpen(s)) return false;
    if (filters.status === "closing-soon" && s !== "closing-soon") return false;
    return matchesQuery(f, filters.query.trim().slice(0, 80));
  });
}

const STATUS_ORDER: Record<LiveStatus, number> = { "closing-soon": 0, open: 1, rolling: 2, unknown: 3, closed: 4 };

/** Closing soon first (earliest deadline first), then open, rolling, unknown, closed; A–Z within. */
export function sortFunders(funders: Funder[], today: Date): Funder[] {
  return [...funders].sort((a, b) => {
    const sa = liveStatus(a, today);
    const sb = liveStatus(b, today);
    if (sa !== sb) return STATUS_ORDER[sa] - STATUS_ORDER[sb];
    const da = daysUntil(a.deadline, today) ?? Infinity;
    const db = daysUntil(b.deadline, today) ?? Infinity;
    return da - db || a.name.localeCompare(b.name);
  });
}

export function closingSoon(funders: Funder[], today: Date): Funder[] {
  return sortFunders(funders.filter((f) => liveStatus(f, today) === "closing-soon"), today);
}

/** Sectors used in the data, most common first, for the filter menu. */
/** Sectors shared by at least `minCount` funders, most common first. Rarer sectors are still found by search. */
export function sectorOptions(funders: Funder[], minCount = 3): string[] {
  const counts = new Map<string, number>();
  for (const f of funders) for (const s of f.sectors) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([, n]) => n >= minCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([s]) => s);
}

/** Up to `limit` funders sharing type or stage with `f`, most overlap first. */
export function relatedFunders(f: Funder, all: Funder[], limit = 3): Funder[] {
  const score = (o: Funder) => (o.type === f.type ? 2 : 0) + o.stages.filter((s) => f.stages.includes(s)).length + o.sectors.filter((s) => f.sectors.includes(s)).length;
  return all.filter((o) => o.slug !== f.slug).map((o) => ({ o, s: score(o) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.o.name.localeCompare(b.o.name)).slice(0, limit).map((x) => x.o);
}

/** Lowercase, hyphenated slug from a name. */
export function slugify(name: string): string {
  return name.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
