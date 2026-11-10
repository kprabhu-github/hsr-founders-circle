// Validation for the organizer event editor. Pure, so it runs the same in tests and on the
// server; the server action never trusts the browser's copy of these rules.
import { z } from "zod";
import { isValidDate } from "./calendar.ts";
import { QuestionsSchema } from "./registration.ts";
import { EVENT_CATEGORIES, REGISTRATION_MODES, type EventCategory } from "./types.ts";

export const MAX_HOSTS = 6;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAPS_HOSTS = new Set(["google.com", "www.google.com", "maps.google.com", "maps.app.goo.gl", "goo.gl"]);

const trimmed = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => trimmed(max).transform((v) => v || null);

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Only Google Maps links, so a venue link can't send guests somewhere unexpected. */
export function isGoogleMapsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !MAPS_HOSTS.has(url.hostname)) return false;
    if (url.hostname === "goo.gl") return url.pathname.startsWith("/maps");
    if (url.hostname.endsWith("google.com") && url.hostname !== "maps.google.com") return url.pathname.startsWith("/maps");
    return true;
  } catch {
    return false;
  }
}

const categories = Object.keys(EVENT_CATEGORIES) as [EventCategory, ...EventCategory[]];

export const EventInputSchema = z
  .object({
    chapterId: z.string().trim().max(36).transform((v) => v || null),
    title: trimmed(160).min(3, "Give the event a title of at least 3 characters."),
    category: z.enum(categories, { message: "Choose a format." }),
    summary: trimmed(300).min(10, "Write a one-line summary of at least 10 characters."),
    description: optionalText(8000),
    date: z.string().trim().refine(isValidDate, "Choose a valid date."),
    start: z.string().trim().regex(TIME_RE, "Choose a start time."),
    end: z.string().trim().transform((v) => v || null).refine((v) => v === null || TIME_RE.test(v), "Choose a valid end time."),
    area: trimmed(120).min(2, "Add the area, for example HSR Layout."),
    venueName: optionalText(160),
    venueAddress: optionalText(300),
    mapsUrl: optionalText(500).refine((v) => v === null || isGoogleMapsUrl(v), "Use a Google Maps link (google.com/maps or maps.app.goo.gl)."),
    addressVisibility: z.enum(["public", "confirmed"]),
    capacity: z
      .string()
      .trim()
      .transform((v) => (v ? Number(v) : null))
      .refine((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 5000), "Capacity must be a whole number from 1 to 5,000."),
    registrationMode: z.enum(REGISTRATION_MODES),
    rsvpUrl: optionalText(500).refine((v) => v === null || isHttpsUrl(v), "The registration link must start with https://."),
    visibility: z.enum(["public", "members"]),
    hosts: z.array(trimmed(120)).max(MAX_HOSTS).transform((list) => list.filter(Boolean)),
    questions: QuestionsSchema.default([]),
    /** Ticket price in rupees as typed ("", "499", "1,499.50"); blank or 0 means free. */
    price: z
      .string()
      .trim()
      .default("")
      .transform((v) => v.replace(/[,₹\s]/g, ""))
      .refine((v) => v === "" || /^\d{1,6}(\.\d{1,2})?$/.test(v), "Enter the price in rupees, for example 499.")
      .transform((v) => (v === "" ? null : Math.round(Number(v) * 100)))
      .transform((p) => (p === 0 ? null : p))
      .refine((p) => p === null || (p >= 100 && p <= 10_000_000), "Prices go from ₹1 to ₹1,00,000."),
    /** Hours before the start up to which a guest who cancels gets a full refund; "" means no refunds. */
    refundCutoffHours: z
      .string()
      .trim()
      .default("")
      .refine((v) => v === "" || v === "choose" || /^\d{1,3}$/.test(v), "Choose a refund rule.")
      .transform((v) => (v === "" ? null : v === "choose" ? -1 : Number(v)))
      .refine((v) => v === null || (v >= -1 && v <= 720), "Choose a refund rule."),
  })
  .superRefine((v, ctx) => {
    if (v.end !== null && v.end <= v.start) ctx.addIssue({ code: "custom", path: ["end"], message: "The end time must be after the start time." });
    if (v.registrationMode === "external" && !v.rsvpUrl) ctx.addIssue({ code: "custom", path: ["rsvpUrl"], message: "Add the registration link, or set registration to closed." });
    if (v.price !== null && v.refundCutoffHours === -1) ctx.addIssue({ code: "custom", path: ["refundCutoffHours"], message: "Choose what happens to the money when a guest cancels." });
    if (v.price !== null && v.registrationMode !== "open" && v.registrationMode !== "approval") ctx.addIssue({ code: "custom", path: ["price"], message: "Paid tickets need registration on this site (open or approval)." });
    if (v.addressVisibility === "public" && !v.venueName && !v.venueAddress) ctx.addIssue({ code: "custom", path: ["venueAddress"], message: "Add the venue or address before showing it publicly." });
  })
  // Questions are kept when registration is switched off, so earlier guests' answers stay readable;
  // they're only asked while people register on this site.
  .transform((v) => ({ ...v, rsvpUrl: v.registrationMode === "external" ? v.rsvpUrl : null, refundCutoffHours: v.price === null || v.refundCutoffHours === -1 ? null : v.refundCutoffHours }));

export type EventInput = z.output<typeof EventInputSchema>;
/** What the editor form sends: every field as a string, hosts as a list. */
export type EventFormValues = z.input<typeof EventInputSchema>;

export type ValidationResult = { ok: true; data: EventInput } | { ok: false; message: string; field: string | null };

export function validateEventInput(raw: unknown): ValidationResult {
  const parsed = EventInputSchema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const issue = parsed.error.issues[0];
  return { ok: false, message: issue?.message ?? "Check the form and try again.", field: issue?.path.map(String).join(".") || null };
}

/** "Founder Hot Seat: pricing" on 2026-11-21 → "founder-hot-seat-pricing-2026-11-21" */
export function eventSlug(title: string, date: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
  return `${base || "event"}-${date}`;
}

/** A Google Maps search link built from the venue, used when the organizer didn't paste one. */
export function mapsSearchUrl(parts: readonly (string | null)[]): string | null {
  const query = parts.filter(Boolean).join(", ");
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null;
}
