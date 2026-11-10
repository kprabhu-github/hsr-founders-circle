import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCalendar, escapeText, foldLine, googleCalendarUrl, istToUtcStamp } from "./ics.ts";
import { eventSlug, isGoogleMapsUrl, mapsSearchUrl, validateEventInput, type EventFormValues } from "./input.ts";
import { toCircleEvent, toEventDetail, type EventRow } from "./rows.ts";

const FORM: EventFormValues = {
  chapterId: "chapter-1",
  title: "Founder Hot Seat: pricing",
  category: "hot-seat",
  summary: "One founder brings a real pricing problem.",
  description: "",
  date: "2026-11-21",
  start: "18:30",
  end: "20:30",
  area: "HSR Layout, Bengaluru",
  venueName: "",
  venueAddress: "",
  mapsUrl: "",
  addressVisibility: "confirmed",
  capacity: "",
  registrationMode: "closed",
  rsvpUrl: "",
  visibility: "public",
  hosts: ["Asha", " ", "Ravi"],
};

const ROW: EventRow = {
  id: "e1", chapter_id: "chapter-1", slug: "founder-hot-seat-pricing-2026-11-21", title: "Founder Hot Seat: pricing", category: "hot-seat",
  summary: "One founder brings a real pricing problem.", description: "Line one.\n\nLine two.", event_date: "2026-11-21", start_time: "18:30", end_time: "20:30",
  area: "HSR Layout", venue_name: "Third Wave Coffee", venue_address: "27th Main, Sector 2", maps_url: null, address_visibility: "confirmed",
  capacity: 20, registration_mode: "external", rsvp_url: "https://lu.ma/x", visibility: "public", status: "published", sequence: 3,
  updated_at: new Date("2026-11-10T06:00:00Z"), price_paise: null, currency: "INR", refund_cutoff_hours: null,
};

const invalid = (over: Partial<EventFormValues>) => validateEventInput({ ...FORM, ...over });

test("a complete form validates, with blanks turned into nulls and empty hosts dropped", () => {
  const r = validateEventInput(FORM);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.data.description, null);
  assert.equal(r.data.capacity, null);
  assert.equal(r.data.rsvpUrl, null);
  assert.deepEqual(r.data.hosts, ["Asha", "Ravi"]);
});

test("the editor rejects bad dates, times, capacity and links with a field to highlight", () => {
  assert.deepEqual(invalid({ date: "2026-02-30" }), { ok: false, message: "Choose a valid date.", field: "date" });
  assert.equal((invalid({ end: "18:00" }) as { field: string }).field, "end");
  assert.equal((invalid({ capacity: "0" }) as { field: string }).field, "capacity");
  assert.equal((invalid({ capacity: "2.5" }) as { field: string }).field, "capacity");
  assert.equal((invalid({ registrationMode: "external", rsvpUrl: "" }) as { field: string }).field, "rsvpUrl");
  assert.equal((invalid({ registrationMode: "external", rsvpUrl: "http://lu.ma/x" }) as { field: string }).field, "rsvpUrl");
  assert.equal((invalid({ mapsUrl: "https://evil.example/maps" }) as { field: string }).field, "mapsUrl");
  assert.equal((invalid({ addressVisibility: "public" }) as { field: string }).field, "venueAddress");
  assert.equal(invalid({ category: "party" as never }).ok, false);
  assert.equal(invalid({ registrationMode: "invite" as never }).ok, false);
});

test("a registration link is dropped when registration is closed", () => {
  const r = validateEventInput({ ...FORM, rsvpUrl: "https://lu.ma/x" });
  assert.ok(r.ok && r.data.rsvpUrl === null);
});

test("only Google Maps links are accepted for the venue", () => {
  for (const ok of ["https://maps.app.goo.gl/abc", "https://www.google.com/maps/place/x", "https://maps.google.com/?q=x", "https://goo.gl/maps/abc"]) assert.ok(isGoogleMapsUrl(ok), ok);
  for (const bad of ["http://maps.app.goo.gl/abc", "https://www.google.com/search?q=x", "https://goo.gl/abc", "https://google.com.evil.io/maps", "javascript:alert(1)"]) assert.ok(!isGoogleMapsUrl(bad), bad);
  assert.equal(mapsSearchUrl([null, "27th Main", "HSR"]), "https://www.google.com/maps/search/?api=1&query=27th%20Main%2C%20HSR");
  assert.equal(mapsSearchUrl([null, null]), null);
});

test("slugs are readable, accent-free and carry the date", () => {
  assert.equal(eventSlug("Founder Hot Seat: Pricing B2B!", "2026-11-21"), "founder-hot-seat-pricing-b2b-2026-11-21");
  assert.equal(eventSlug("Café Ünïcode", "2026-01-02"), "cafe-unicode-2026-01-02");
  assert.equal(eventSlug("!!!", "2026-01-02"), "event-2026-01-02");
});

test("a confirmed-guests address is removed from the visitor's copy, not just hidden", () => {
  const visitor = toEventDetail(ROW, ["Asha"]);
  assert.equal(visitor.venue, null);
  assert.equal(visitor.address, null);
  assert.equal(visitor.mapsUrl, null);
  assert.ok(!JSON.stringify(visitor).includes("27th Main"));
  const organizer = toEventDetail(ROW, ["Asha"], true);
  assert.equal(organizer.address, "27th Main, Sector 2");
  assert.match(organizer.mapsUrl ?? "", /google\.com\/maps\/search/);
  assert.equal(toEventDetail({ ...ROW, address_visibility: "public" }, []).venue, "Third Wave Coffee");
});

test("registration links only show for published external events", () => {
  assert.equal(toEventDetail(ROW, []).rsvpUrl, "https://lu.ma/x");
  assert.equal(toEventDetail({ ...ROW, status: "cancelled" }, []).rsvpUrl, null);
  assert.equal(toEventDetail({ ...ROW, status: "draft" }, []).rsvpUrl, null);
  const open = toEventDetail({ ...ROW, registration_mode: "open" }, []);
  assert.equal(open.registrationMode, "open");
  assert.equal(open.rsvpUrl, null, "events that register here never show an outside link");
  const card = toCircleEvent(toEventDetail({ ...ROW, status: "cancelled" }, []));
  assert.equal(card.cancelled, true);
  assert.equal(card.hasPage, true);
  assert.ok(!("description" in card));
});

test("IST times convert to UTC, across midnight too", () => {
  assert.equal(istToUtcStamp("2026-11-21", "18:30"), "20261121T130000Z");
  assert.equal(istToUtcStamp("2026-11-21", "03:00"), "20261120T213000Z");
  assert.equal(istToUtcStamp("2026-12-31", "23:00", 120), "20261231T193000Z");
  assert.equal(istToUtcStamp("2027-01-01", "04:00"), "20261231T223000Z");
});

test("calendar text is escaped and long lines are folded without breaking characters", () => {
  assert.equal(escapeText("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
  assert.equal(escapeText("x\rATTENDEE:evil\u0007"), "x\\nATTENDEE:evil", "a bare carriage return can't start a new property line");
  const folded = foldLine(`DESCRIPTION:${"₹".repeat(40)}`);
  for (const line of folded.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75);
  assert.equal(folded.replace(/\r\n /g, ""), `DESCRIPTION:${"₹".repeat(40)}`);
});

test("the .ics file has a stable UID, sequence, cancellation and no hidden address", () => {
  const ics = buildCalendar([toEventDetail(ROW, ["Asha"]), toEventDetail({ ...ROW, id: "e2", status: "cancelled", end_time: null }, [])], { siteUrl: "https://foundercircle.org.in", name: "Founder Circle events", now: new Date("2026-11-10T06:00:00Z") });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("UID:e1@foundercircle.org.in"));
  assert.ok(ics.includes("SEQUENCE:3"));
  assert.ok(ics.includes("DTSTART:20261121T130000Z") && ics.includes("DTEND:20261121T150000Z"));
  assert.ok(ics.includes("STATUS:CANCELLED") && ics.includes("SUMMARY:Cancelled: Founder Hot Seat: pricing"));
  assert.ok(ics.includes("DTEND:20261121T150000Z"), "a missing end time defaults to two hours");
  assert.ok(!ics.includes("27th Main") && !ics.includes("Third Wave"));
  assert.ok(ics.includes("URL:https://foundercircle.org.in/events/founder-hot-seat-pricing-2026-11-21"));
});

test("the Google Calendar link carries the UTC times and the event page", () => {
  const url = new URL(googleCalendarUrl(toEventDetail(ROW, []), "https://foundercircle.org.in"));
  assert.equal(url.hostname, "calendar.google.com");
  assert.equal(url.searchParams.get("dates"), "20261121T130000Z/20261121T150000Z");
  assert.match(url.searchParams.get("details") ?? "", /\/events\/founder-hot-seat-pricing-2026-11-21$/);
  assert.equal(url.searchParams.get("location"), "HSR Layout");
});
