// Event emails as plain text and simple HTML. Pure: no database or network, so every message is
// unit-tested. All values are escaped; organizer text never becomes markup. The venue address is
// included only where the recipient has a confirmed place, matching the event page.
import { formatTime } from "../events/calendar.ts";

export interface EmailEvent {
  title: string;
  slug: string;
  date: string; // YYYY-MM-DD (IST)
  start: string; // HH:mm
  end: string | null;
  area: string;
  venueName: string | null;
  venueAddress: string | null;
  mapsUrl: string | null;
}

export interface RenderedEmail { subject: string; text: string; html: string }

export type EmailKind =
  | "registration_pending"
  | "registration_confirmed"
  | "registration_waitlisted"
  | "waitlist_promoted"
  | "registration_declined"
  | "registration_removed"
  | "event_changed"
  | "event_cancelled"
  | "reminder_24h"
  | "reminder_2h"
  | "announcement"
  | "payment_due"
  | "hold_expired"
  | "payment_refunded";

export interface EmailContext {
  kind: EmailKind;
  guestName: string;
  event: EmailEvent;
  siteUrl: string;
  /** Show the venue address: only for guests with a confirmed place. */
  showVenue: boolean;
  /** For waitlist emails. */
  waitlistPosition?: number | null;
  /** For announcements: the organizer's subject and text. */
  announcement?: { subject: string; body: string };
  /** For "payment_due": the deadline to pay for an offered place. */
  payBy?: Date | null;
  /** For a paid confirmation or a refund: what was paid. */
  receipt?: { amount: string; paymentId: string } | null;
  /** Confirmed guests' ticket code, shown so they can check in without signal. */
  ticketCode?: string | null;
  /** Footer link for mail the guest can switch off. */
  unsubscribeUrl?: string | null;
  unsubscribeLabel?: string;
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Strips characters that could break an email header. */
export function headerSafe(value: string, max = 200): string {
  return value.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim().slice(0, max);
}

function payByText(d: Date): string {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(d) + " IST";
}

export function longDate(date: string): string {
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

function when(e: EmailEvent): string {
  const time = e.end ? `${formatTime(e.start)} to ${formatTime(e.end)}` : formatTime(e.start);
  return `${longDate(e.date)}, ${time} IST`;
}

function where(e: EmailEvent, showVenue: boolean): string {
  if (!showVenue) return `${e.area} (the exact venue is shared with confirmed guests)`;
  return [e.venueName, e.venueAddress, e.area].filter(Boolean).join(", ");
}

const firstName = (name: string) => headerSafe(name, 60).split(" ")[0] || "there";

interface Body {
  subject: string;
  lead: string;
  /** Extra paragraphs after the event details. */
  after?: string[];
  /** Set false for messages where the event details would mislead (e.g. declined). */
  details?: boolean;
}

function body(ctx: EmailContext): Body {
  const t = ctx.event.title;
  switch (ctx.kind) {
    case "registration_pending":
      return { subject: `Request received: ${t}`, lead: "Thanks for asking to join. An organizer reviews each request and you'll get an email as soon as they decide.", after: ["You don't need to do anything else for now."] };
    case "registration_confirmed":
      return { subject: `You're in: ${t}`, lead: "Your place is confirmed. A calendar file is attached so you can add it in one tap.", after: ["Can't make it any more? Please cancel from the event page so someone on the waitlist can take your place."] };
    case "registration_waitlisted":
      return { subject: `You're on the waitlist: ${t}`, lead: `The event is full, so you're on the waitlist${ctx.waitlistPosition ? ` at number ${ctx.waitlistPosition}` : ""}. If a place opens up you'll move up automatically and we'll email you.` };
    case "waitlist_promoted":
      return { subject: `A place opened up: ${t}`, lead: "Good news: someone cancelled and your place is now confirmed. A calendar file is attached.", after: ["If you can no longer come, please cancel from the event page so the next person can have the place."] };
    case "registration_declined":
      return { subject: `About your request: ${t}`, lead: "Thank you for your interest. The organizers weren't able to offer you a place at this event. We hope to see you at another one soon.", details: false };
    case "registration_removed":
      return { subject: `Your place has been cancelled: ${t}`, lead: "An organizer has cancelled your place at this event. If you think this is a mistake, please reply to an organizer.", details: false };
    case "event_changed":
      return { subject: `Updated details: ${t}`, lead: "The organizers have changed the date, time or place of this event. Here are the latest details.", after: ctx.showVenue ? ["An updated calendar file is attached."] : [] };
    case "event_cancelled":
      return { subject: `Cancelled: ${t}`, lead: "We're sorry: this event has been cancelled. You don't need to do anything.", details: false };
    case "reminder_24h":
      return { subject: `Tomorrow: ${t}`, lead: "A reminder that you're coming to this event. See you there." , after: ["Plans changed? Please cancel from the event page so someone on the waitlist can come."] };
    case "reminder_2h":
      return { subject: `Starting soon: ${t}`, lead: "This event starts in about two hours." };
    case "payment_due":
      return {
        subject: `A place is yours if you pay: ${t}`,
        lead: `A place has opened up for you. It's held until ${ctx.payBy ? payByText(ctx.payBy) : "shortly before the event"}; pay on the event page to confirm it. After that it goes to the next person waiting.`,
      };
    case "hold_expired":
      return { subject: `Your held place has been released: ${t}`, lead: "We held a place for you, but the payment didn't come through in time, so it has gone to the next person. If you'd still like to come, register again on the event page while places remain.", after: ["If you did pay, the money will be refunded in full automatically."] };
    case "payment_refunded":
      return { subject: `Refund on its way: ${t}`, lead: `We've refunded your payment${ctx.receipt ? ` of ${ctx.receipt.amount}` : ""} in full. Razorpay usually takes 5 to 7 working days to return it to your account.`, details: false };
    case "announcement":
      return { subject: `${ctx.announcement?.subject ?? "Update"}: ${t}`, lead: ctx.announcement?.body ?? "" };
  }
}

const RED = "#f43138";
const INK = "#252326";
const MUTED = "#6b6870";

function paragraphsHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;line-height:1.6">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function renderEmail(ctx: EmailContext): RenderedEmail {
  const b = body(ctx);
  const e = ctx.event;
  const url = `${ctx.siteUrl}/events/${e.slug}`;
  const showDetails = b.details !== false;
  const subject = headerSafe(b.subject, 150);
  const greeting = `Hi ${firstName(ctx.guestName)},`;
  const venue = where(e, ctx.showVenue);
  const mapLine = ctx.showVenue && e.mapsUrl ? e.mapsUrl : null;
  const receiptLine = ctx.receipt && (ctx.kind === "registration_confirmed" || ctx.kind === "payment_refunded")
    ? `${ctx.kind === "payment_refunded" ? "Refunded" : "Paid"}: ${ctx.receipt.amount} (Razorpay payment ${ctx.receipt.paymentId}). This is a payment receipt, not a tax invoice.`
    : null;
  const ticketLine = ctx.ticketCode && ctx.showVenue
    ? `At the door, show the QR code on the event page, or give your ticket code: ${ctx.ticketCode.slice(0, 4)}-${ctx.ticketCode.slice(4, 8)}-${ctx.ticketCode.slice(8)}`
    : null;
  const unsubscribe = ctx.unsubscribeUrl ? `${ctx.unsubscribeLabel ?? "Stop these emails"}: ${ctx.unsubscribeUrl}` : null;

  const text = [
    greeting,
    "",
    b.lead,
    ...(showDetails ? ["", e.title, when(e), venue, ...(mapLine ? [`Map: ${mapLine}`] : []), "", `Event page: ${url}`] : ["", `Event: ${e.title}`]),
    ...(receiptLine ? ["", receiptLine] : []),
    ...(ticketLine ? ["", ticketLine] : []),
    ...(b.after?.length ? ["", ...b.after] : []),
    "",
    "Founder Circle",
    ...(unsubscribe ? ["", unsubscribe] : []),
  ].join("\n");

  const detailsHtml = showDetails
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-top:1px solid #e9e6e4;border-bottom:1px solid #e9e6e4;margin:6px 0 18px">
        <tr><td style="padding:14px 0">
          <p style="margin:0 0 6px;font-size:18px;font-weight:800;color:${INK}">${escapeHtml(e.title)}</p>
          <p style="margin:0 0 4px">${escapeHtml(when(e))}</p>
          <p style="margin:0;color:${MUTED}">${escapeHtml(venue)}</p>
          ${mapLine ? `<p style="margin:8px 0 0"><a href="${escapeHtml(mapLine)}" style="color:${RED}">Open in Google Maps</a></p>` : ""}
        </td></tr>
      </table>
      <p style="margin:0 0 18px"><a href="${escapeHtml(url)}" style="display:inline-block;background:${RED};color:#ffffff;text-decoration:none;font-weight:700;padding:11px 18px">View the event</a></p>`
    : `<p style="margin:0 0 18px;color:${MUTED}">Event: ${escapeHtml(e.title)}</p>`;

  const html = `<!doctype html><html><body style="margin:0;background:#fbfaf8">
  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#fbfaf8"><tr><td style="padding:24px 12px">
    <table role="presentation" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e9e6e4;font-family:'DM Sans',Arial,sans-serif;font-size:15px;color:${INK}">
      <tr><td style="border-top:4px solid ${RED};padding:26px 28px">
        <p style="margin:0 0 18px;font-size:12px;font-weight:800;letter-spacing:.12em;color:${RED}">FOUNDER CIRCLE</p>
        <p style="margin:0 0 14px">${escapeHtml(greeting)}</p>
        ${paragraphsHtml(b.lead)}
        ${detailsHtml}
        ${receiptLine ? `<p style="margin:0 0 14px;line-height:1.6;color:${MUTED}">${escapeHtml(receiptLine)}</p>` : ""}
        ${ticketLine ? `<p style="margin:0 0 14px;line-height:1.6">${escapeHtml(ticketLine)}</p>` : ""}
        ${(b.after ?? []).map((p) => `<p style="margin:0 0 14px;line-height:1.6;color:${MUTED}">${escapeHtml(p)}</p>`).join("")}
        <p style="margin:18px 0 0;color:${MUTED};font-size:13px">Founder Circle, Bengaluru</p>
        ${ctx.unsubscribeUrl ? `<p style="margin:10px 0 0;font-size:12px"><a href="${escapeHtml(ctx.unsubscribeUrl)}" style="color:${MUTED}">${escapeHtml(ctx.unsubscribeLabel ?? "Stop these emails")}</a></p>` : ""}
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  return { subject, text, html };
}
