// Circle events shown on the /events calendar. Dates and times are Bengaluru local time (IST).

export type EventCategory = "breakfast" | "hot-seat" | "after-hours" | "workshop";

export const EVENT_CATEGORIES: Record<EventCategory, string> = {
  breakfast: "Circle Breakfast",
  "hot-seat": "Founder Hot Seat",
  "after-hours": "Founders After Hours",
  workshop: "Workshops",
};

export type CircleEvent = {
  slug: string;
  title: string;
  category: EventCategory;
  /** Local date, YYYY-MM-DD (IST). */
  date: string;
  /** Local start time, HH:mm (24-hour, IST). */
  start: string;
  /** Local end time, HH:mm, or null when not announced. */
  end: string | null;
  summary: string;
  /** Neighbourhood or area, e.g. "HSR Layout". */
  area: string;
  /** Venue name, or null while it is shared only with confirmed attendees. */
  venue: string | null;
  hosts: string[];
  /** Where people register (Luma, Google Form, etc.), or null while registration is closed. */
  rsvpUrl: string | null;
  image: string | null;
  /** "sample" events are illustrative and only appear in preview mode. */
  status: "published" | "sample";
};
