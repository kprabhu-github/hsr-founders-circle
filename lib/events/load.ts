import "server-only";
// The events this deployment shows: database events (published and cancelled), plus the
// static sample events in preview mode only.
import { isDatabaseConfigured } from "../db.ts";
import { toCircleEvent } from "./rows.ts";
import { SITE_EVENTS } from "./site.ts";
import { listPublicEvents, recentEventsFrom, type Viewer } from "./store.ts";
import type { CircleEvent } from "./types.ts";

const byStart = (a: CircleEvent, b: CircleEvent) => `${a.date}T${a.start}`.localeCompare(`${b.date}T${b.start}`);

/** `failed` is true when the database couldn't be read, so the page can say so instead of looking empty. */
export async function loadSiteEvents(viewer: Viewer): Promise<{ events: CircleEvent[]; failed: boolean }> {
  if (!isDatabaseConfigured()) return { events: SITE_EVENTS, failed: false };
  try {
    const stored = await listPublicEvents(viewer, recentEventsFrom());
    return { events: [...SITE_EVENTS, ...stored.map(toCircleEvent)].toSorted(byStart), failed: false };
  } catch (error) {
    console.error("[events] could not load events from the database", error);
    return { events: SITE_EVENTS, failed: true };
  }
}
