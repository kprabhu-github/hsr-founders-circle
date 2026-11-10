// The read-only public JSON API (/api/public/v1/*). Pure functions: each takes the request's
// query parameters and returns a status and an envelope, so route handlers stay one line and
// everything here is unit-testable. Only public site content goes out; no member data.
import { z } from "zod";
import { SITE_EVENTS } from "../events/site.ts";
import { EVENT_CATEGORIES, type CircleEvent } from "../events/types.ts";
import { EVENT_TIME_ZONE, istNowKey, splitByPeriod } from "../events/calendar.ts";
import { SITE_POSTS } from "../blog/site.ts";
import { BLOG_CATEGORIES } from "../blog/types.ts";
import { FUNDERS, DIRECTORY_LAST_CHECKED } from "../funding/directory.ts";
import { filterFunders, liveStatus, DEFAULT_FILTERS } from "../funding/filter.ts";
import { STAGE_LABELS, TYPE_LABELS, type Funder } from "../funding/types.ts";
import { circles, PITCH_READY, STATUS_LABELS } from "../circles.ts";
import { programs } from "../content.ts";
import { isPreviewMode } from "../preview.ts";
import { getSearchIndex } from "../search/entries.ts";
import { KIND_SHORT_LABEL, MAX_QUERY_LENGTH, search } from "../search/rank.ts";
import { absoluteUrl, markdownPath } from "./site.ts";

export const API_BASE = "/api/public/v1";

export interface ApiMeta {
  total: number;
  page?: number;
  limit?: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta?: ApiMeta;
}

export interface ApiResult<T = unknown> {
  status: number;
  body: ApiEnvelope<T>;
}

type Query = Record<string, string | undefined>;

const ok = <T>(data: T, meta?: ApiMeta): ApiResult<T> => ({ status: 200, body: { success: true, data, error: null, ...(meta ? { meta } : {}) } });
const fail = (status: number, error: string): ApiResult<never> => ({ status, body: { success: false, data: null, error } });

/** Turns a zod failure into one readable sentence, e.g. "type: Invalid option". */
function describeIssues(error: z.ZodError): string {
  return error.issues.map((i) => `${i.path.join(".") || "query"}: ${i.message}`).join("; ");
}

function parseQuery<S extends z.ZodType>(schema: S, query: Query): { data: z.infer<S> } | { error: ApiResult<never> } {
  const parsed = schema.safeParse(query);
  return parsed.success ? { data: parsed.data } : { error: fail(400, describeIssues(parsed.error)) };
}

const pageUrls = (path: string) => ({ url: absoluteUrl(path), markdownUrl: absoluteUrl(markdownPath(path)) });

// ---------- events ----------

const eventsQuery = z.object({ period: z.enum(["upcoming", "past", "all"]).default("upcoming") });

function eventDto(e: CircleEvent) {
  return {
    slug: e.slug,
    title: e.title,
    category: e.category,
    categoryLabel: EVENT_CATEGORIES[e.category],
    date: e.date,
    start: e.start,
    end: e.end,
    timeZone: EVENT_TIME_ZONE,
    area: e.area,
    venue: e.venue,
    hosts: e.hosts,
    summary: e.summary,
    registrationUrl: e.rsvpUrl,
    isSample: e.status === "sample",
    url: absoluteUrl("/events"),
  };
}

export function listEvents(query: Query, now: Date = new Date()): ApiResult {
  const q = parseQuery(eventsQuery, query);
  if ("error" in q) return q.error;
  const { upcoming, past } = splitByPeriod(SITE_EVENTS, istNowKey(now));
  const chosen = q.data.period === "upcoming" ? upcoming : q.data.period === "past" ? past : [...upcoming, ...past];
  return ok(chosen.map(eventDto), { total: chosen.length });
}

// ---------- circles and programs ----------

export function listCircles(): ApiResult {
  const data = circles.map((c) => ({
    slug: c.slug, name: c.name, forWho: c.forWho, talksAbout: c.talksAbout, status: c.status, statusLabel: STATUS_LABELS[c.status], url: absoluteUrl("/circles"),
  }));
  return ok(data, { total: data.length });
}

export function listPrograms(): ApiResult {
  const recurring = programs.filter((p) => isPreviewMode || p.launch).map((p) => ({
    slug: p.slug,
    name: p.name,
    description: p.description,
    format: p.publicFormat ?? p.format,
    audience: p.audience,
    status: p.launch ? "running" : "proposed",
    url: absoluteUrl(`/programs#${p.slug}`),
  }));
  const pitchReady = {
    slug: "pitch-ready", name: "Pitch Ready", description: "Peer-led preparation for accelerator applications and first rounds.",
    format: "Application reviews, mock pitches and weekly working sessions", audience: PITCH_READY.forWho.join("; "),
    status: PITCH_READY.status, url: absoluteUrl("/programs/pitch-ready"),
  };
  const data = [...recurring, pitchReady];
  return ok(data, { total: data.length });
}

// ---------- funders ----------

const MAX_FUNDER_LIMIT = 100;
const funderTypes = Object.keys(TYPE_LABELS) as [Funder["type"], ...Funder["type"][]];
const stages = Object.keys(STAGE_LABELS) as [Funder["stages"][number], ...Funder["stages"][number][]];

const fundersQuery = z.object({
  q: z.string().max(80).default(""),
  type: z.enum(funderTypes).optional(),
  stage: z.enum(stages).optional(),
  location: z.enum(["india", "global"]).optional(),
  status: z.enum(["open", "closing-soon"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_FUNDER_LIMIT).default(50),
});

function funderDto(f: Funder, now: Date) {
  return {
    slug: f.slug,
    name: f.name,
    type: f.type,
    typeLabel: TYPE_LABELS[f.type],
    summary: f.summary,
    offers: f.offers,
    stages: f.stages,
    sectors: f.sectors,
    cheque: f.cheque,
    location: f.location,
    city: f.city,
    applications: f.applications,
    applicationStatus: liveStatus(f, now),
    deadline: f.deadline,
    cohortNote: f.cohortNote,
    applyUrl: f.applyUrl,
    websiteUrl: f.websiteUrl,
    sourceUrl: f.sourceUrl,
    lastChecked: f.lastChecked,
    ...pageUrls(`/resources/funding/${f.slug}`),
  };
}

export function listFunders(query: Query, now: Date = new Date()): ApiResult {
  const q = parseQuery(fundersQuery, query);
  if ("error" in q) return q.error;
  const { page, limit, ...rest } = q.data;
  const matches = filterFunders(FUNDERS, {
    ...DEFAULT_FILTERS,
    query: rest.q,
    type: rest.type ?? "all",
    stage: rest.stage ?? "all",
    location: rest.location ?? "all",
    status: rest.status ?? "all",
  }, now);
  const slice = matches.slice((page - 1) * limit, page * limit).map((f) => funderDto(f, now));
  return ok(slice, { total: matches.length, page, limit });
}

export function getFunder(slug: string, now: Date = new Date()): ApiResult {
  const f = FUNDERS.find((x) => x.slug === slug);
  return f ? ok(funderDto(f, now)) : fail(404, `No funder with slug "${slug.slice(0, 80)}".`);
}

// ---------- articles and search ----------

export function listArticles(): ApiResult {
  const data = SITE_POSTS.map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    category: p.category,
    categoryLabel: BLOG_CATEGORIES[p.category].label,
    author: p.author,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt ?? null,
    tags: p.tags,
    isSample: p.status === "sample",
    ...pageUrls(`/resources/blogs/${p.slug}`),
  }));
  return ok(data, { total: data.length });
}

const MAX_SEARCH_LIMIT = 30;
const searchQuery = z.object({
  q: z.string().trim().min(1, "Add a search term").max(MAX_QUERY_LENGTH),
  limit: z.coerce.number().int().min(1).max(MAX_SEARCH_LIMIT).default(10),
});

/** Sign-in and member pages are in the site search, but an API feed for AI tools has no use for them. */
const PRIVATE_PATHS = new Set(["/login", "/member"]);

export function searchSite(query: Query): ApiResult {
  const q = parseQuery(searchQuery, query);
  if ("error" in q) return q.error;
  const data = search(getSearchIndex(), q.data.q, q.data.limit).filter((r) => !PRIVATE_PATHS.has(r.href)).map((r) => ({
    kind: r.kind, label: KIND_SHORT_LABEL[r.kind], title: r.title, description: r.description, url: absoluteUrl(r.href),
  }));
  return ok(data, { total: data.length, limit: q.data.limit });
}

// ---------- index ----------

export interface ApiEndpointInfo {
  path: string;
  summary: string;
  params?: { name: string; description: string; values?: readonly string[] }[];
}

export const API_ENDPOINTS: readonly ApiEndpointInfo[] = [
  { path: "/events", summary: "Announced Circle events (IST). Empty when nothing is announced.", params: [{ name: "period", description: "Which events to return. Default upcoming.", values: ["upcoming", "past", "all"] }] },
  { path: "/programs", summary: "Recurring programs and their status." },
  { path: "/circles", summary: "Sector Circles and their launch status." },
  {
    path: "/funders",
    summary: `The startup funding directory (last checked ${DIRECTORY_LAST_CHECKED}).`,
    params: [
      { name: "q", description: "Words to match in name, summary, sectors or city." },
      { name: "type", description: "Funder type.", values: funderTypes },
      { name: "stage", description: "Startup stage the funder backs.", values: stages },
      { name: "location", description: "India-based or global.", values: ["india", "global"] },
      { name: "status", description: "Only funders taking applications now.", values: ["open", "closing-soon"] },
      { name: "page", description: "Page number, from 1." },
      { name: "limit", description: `Results per page, 1 to ${MAX_FUNDER_LIMIT}. Default 50.` },
    ],
  },
  { path: "/funders/{slug}", summary: "One funder by slug." },
  { path: "/articles", summary: "Published founder blog posts (metadata; full text is in each post's Markdown copy)." },
  { path: "/search", summary: "Search everything public on the site.", params: [{ name: "q", description: "Search words (required)." }, { name: "limit", description: `1 to ${MAX_SEARCH_LIMIT}. Default 10.` }] },
];

/**
 * Short edge cache: event periods and funder deadlines depend on the current time, so a
 * cached answer must not outlive an event ending or a deadline passing by more than minutes.
 */
export const PUBLIC_CACHE_CONTROL = "public, max-age=60, s-maxage=300, stale-while-revalidate=300";

/** Headers every API response carries: open to any origin (read-only, public data). Errors are never cached. */
export function apiHeaders(status: number): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Cache-Control": status === 200 ? PUBLIC_CACHE_CONTROL : "no-store",
    "X-Robots-Tag": "noindex",
  };
}

/** Routes /api/public/v1/<segments> to the right handler. Unknown paths get a 404 envelope. */
export function handlePublicApi(segments: readonly string[], query: Query, now: Date = new Date()): ApiResult {
  const [resource, id, ...extra] = segments;
  if (extra.length > 0) return fail(404, "Unknown endpoint.");
  if (id !== undefined) return resource === "funders" ? getFunder(id, now) : fail(404, "Unknown endpoint.");
  switch (resource) {
    case "events": return listEvents(query, now);
    case "programs": return listPrograms();
    case "circles": return listCircles();
    case "funders": return listFunders(query, now);
    case "articles": return listArticles();
    case "search": return searchSite(query);
    default: return fail(404, `Unknown endpoint. See ${API_BASE}/openapi.json.`);
  }
}
