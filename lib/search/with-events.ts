import "server-only";
// The static search index plus public database events. Events change without a deploy, so
// their part of the index is rebuilt every few minutes rather than once per process. If the
// database is unavailable, search keeps working with the last good copy (or without events).
import { isDatabaseConfigured } from "../db.ts";
import { toCircleEvent } from "../events/rows.ts";
import { listPublicEvents, recentEventsFrom } from "../events/store.ts";
import { eventEntries, getSearchIndex } from "./entries.ts";
import { indexEntries, type IndexedEntry } from "./rank.ts";

const EVENTS_TTL_MS = 2 * 60 * 1000;
let cachedEvents: { at: number; entries: IndexedEntry[] } | null = null;

/** Called after an organizer changes an event, so this server stops showing the old version. */
export function invalidateEventSearchCache(): void {
  cachedEvents = null;
}

async function eventIndex(): Promise<IndexedEntry[]> {
  if (cachedEvents && Date.now() - cachedEvents.at <= EVENTS_TTL_MS) return cachedEvents.entries;
  try {
    // Public events only: search results are cached and shared between visitors.
    const events = await listPublicEvents({ isMember: false, scope: null }, recentEventsFrom());
    cachedEvents = { at: Date.now(), entries: indexEntries(eventEntries(events.map(toCircleEvent))) };
    return cachedEvents.entries;
  } catch (error) {
    console.error("[search] could not load events; searching without them", error);
    return cachedEvents?.entries ?? [];
  }
}

export async function getSearchIndexWithEvents(): Promise<IndexedEntry[]> {
  if (!isDatabaseConfigured()) return getSearchIndex();
  return [...getSearchIndex(), ...(await eventIndex())];
}
