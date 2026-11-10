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
  /** Database events have their own page at /events/{slug}; samples don't. */
  hasPage?: boolean;
  /** Set by organizers when the event is called off. Still listed, clearly marked. */
  cancelled?: boolean;
  /** Not published yet: only organizers previewing it see this. */
  draft?: boolean;
};

/** closed: not open yet; external: an outside link; open: register here; approval: register here, organizer approves. */
export const REGISTRATION_MODES = ["closed", "external", "open", "approval"] as const;
export type RegistrationMode = (typeof REGISTRATION_MODES)[number];
export type AddressVisibility = "public" | "confirmed";
export type EventVisibility = "public" | "members";
export type EventStatus = "draft" | "published" | "cancelled";

/** Everything the event page needs. Private venue details are already removed when not allowed. */
export type EventDetail = CircleEvent & {
  id: string;
  description: string | null;
  /** Full street address, or null when it's shared only with confirmed guests. */
  address: string | null;
  mapsUrl: string | null;
  addressVisibility: AddressVisibility;
  capacity: number | null;
  registrationMode: RegistrationMode;
  visibility: EventVisibility;
  sequence: number;
  updatedAt: Date;
  /** Null for a free event. */
  pricePaise: number | null;
  currency: string;
  refundCutoffHours: number | null;
};
