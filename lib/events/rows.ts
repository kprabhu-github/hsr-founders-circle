// Turns database rows into the shapes the pages use. Pure, so the privacy rules (who sees the
// venue address) are unit-tested without a database.
import { mapsSearchUrl } from "./input.ts";
import type { AddressVisibility, CircleEvent, EventCategory, EventDetail, EventStatus, EventVisibility, RegistrationMode } from "./types.ts";

/** Columns selected by EVENT_COLUMNS in store.ts, with dates already formatted by MySQL. */
export interface EventRow {
  id: string;
  chapter_id: string | null;
  slug: string;
  title: string;
  category: EventCategory;
  summary: string;
  description: string | null;
  event_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string | null;
  area: string;
  venue_name: string | null;
  venue_address: string | null;
  maps_url: string | null;
  address_visibility: AddressVisibility;
  capacity: number | null;
  registration_mode: RegistrationMode;
  rsvp_url: string | null;
  visibility: EventVisibility;
  status: EventStatus;
  sequence: number;
  updated_at: Date;
  price_paise: number | null;
  currency: string;
  refund_cutoff_hours: number | null;
}

/**
 * The event as a visitor may see it. When the organizer keeps the address for confirmed guests,
 * the venue name, street address and map link are all left out, not just hidden in the page.
 */
export function toEventDetail(row: EventRow, hosts: readonly string[], revealAddress = false): EventDetail {
  const showVenue = row.address_visibility === "public" || revealAddress;
  const registrationMode = row.registration_mode;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    date: row.event_date,
    start: row.start_time,
    end: row.end_time,
    summary: row.summary,
    description: row.description,
    area: row.area,
    venue: showVenue ? row.venue_name : null,
    address: showVenue ? row.venue_address : null,
    mapsUrl: showVenue ? row.maps_url ?? mapsSearchUrl([row.venue_name, row.venue_address, row.area]) : null,
    addressVisibility: row.address_visibility,
    hosts: [...hosts],
    rsvpUrl: registrationMode === "external" && row.status === "published" ? row.rsvp_url : null,
    image: null,
    status: "published",
    hasPage: true,
    cancelled: row.status === "cancelled",
    draft: row.status === "draft",
    capacity: row.capacity,
    registrationMode,
    visibility: row.visibility,
    sequence: row.sequence,
    updatedAt: row.updated_at,
    pricePaise: row.price_paise ? Number(row.price_paise) : null,
    currency: row.currency || "INR",
    refundCutoffHours: row.refund_cutoff_hours === null || row.refund_cutoff_hours === undefined ? null : Number(row.refund_cutoff_hours),
  };
}

/** The calendar card view: the same fields minus the long description. */
export function toCircleEvent(detail: EventDetail): CircleEvent {
  const { slug, title, category, date, start, end, summary, area, venue, hosts, rsvpUrl, image, status, hasPage, cancelled, draft } = detail;
  return { slug, title, category, date, start, end, summary, area, venue, hosts, rsvpUrl, image, status, hasPage, cancelled, draft };
}
