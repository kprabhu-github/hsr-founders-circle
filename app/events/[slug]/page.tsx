import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ArrowUpRight, CalendarDays, CalendarPlus, ChevronRight, Clock, IndianRupee, Lock, MapPin, PencilLine, UsersRound } from "lucide-react";
import { canOperateOn } from "@/lib/circle-connect/access";
import { isDatabaseConfigured } from "@/lib/db";
import { formatTime, istNowKey } from "@/lib/events/calendar";
import { googleCalendarUrl } from "@/lib/events/ics";
import { getEventBySlug } from "@/lib/events/store";
import { ACTIVE_STATUSES, registrationGate } from "@/lib/events/registration";
import { getRegistrationView } from "@/lib/events/registrations-store";
import RegisterCard from "@/components/events/RegisterCard";
import { ticketQrSvg } from "@/lib/events/ticket-qr";
import { formatPrice, isTestMode, razorpayConfig } from "@/lib/payments/razorpay";
import { EVENT_CATEGORIES, type EventDetail } from "@/lib/events/types";
import { getViewer } from "@/lib/events/viewer";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

// Shared by generateMetadata and the page, so each request reads the event once.
const lookup = cache(async (slug: string) => {
  if (!isDatabaseConfigured()) return { kind: "not_found" as const };
  return getEventBySlug(slug, await getViewer());
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await lookup((await params).slug);
  if (found.kind === "members_only") return { title: "Members-only event", robots: { index: false } };
  if (found.kind !== "ok") return { title: "Event not found" };
  const e = found.event;
  const indexable = !e.draft && e.visibility === "public";
  return { title: e.title, description: e.summary, robots: indexable ? undefined : { index: false, follow: false } };
}

/** "18:30" + 2 → "20:30", capped at the end of the day (the calendar key is per day). */
const addHours = (time: string, hours: number) => {
  const [h, m] = time.split(":").map(Number);
  return h + hours >= 24 ? "23:59" : `${String(h + hours).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

function refundRule(hours: number | null): string {
  if (hours === null) return "No refund if you cancel. If the organizers cancel the event, you get a full refund.";
  if (hours === 0) return "Full refund if you cancel before the event starts.";
  return `Full refund if you cancel at least ${hours % 24 === 0 && hours >= 48 ? `${hours / 24} days` : `${hours} hours`} before it starts.`;
}

const longDate = (date: string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

function Paragraphs({ text }: { text: string }) {
  return text.split(/\n{2,}/).map((p, i) => <p key={i}>{p.split("\n").flatMap((line, j) => (j === 0 ? [line] : [<br key={j} />, line]))}</p>);
}

function Registration({ event, isPast }: { event: EventDetail; isPast: boolean }) {
  if (event.cancelled) return <p className="event-reg-note">This event has been cancelled.</p>;
  if (isPast) return <p className="event-reg-note">This event has ended.</p>;
  if (event.rsvpUrl) {
    return (
      <a className="button button-red event-reg-button" href={event.rsvpUrl} target="_blank" rel="noopener noreferrer">
        Register <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return <p className="event-reg-note">Registration opens soon. Members hear first.</p>;
}

function MembersOnly({ slug }: { slug: string }) {
  return (
    <div className="page-shell">
      <div className="container event-locked">
        <Lock size={26} aria-hidden="true" />
        <h1>This event is for Circle members</h1>
        <p>Sign in with your member account to see the details. Joining is free.</p>
        <div className="event-locked-actions">
          <Link href={`/login?next=${encodeURIComponent(`/events/${slug}`)}`} className="button button-red">Sign in</Link>
          <Link href="/join" className="button button-light">Join the Circle</Link>
        </div>
      </div>
    </div>
  );
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const found = await lookup(slug);
  if (found.kind === "members_only") return <MembersOnly slug={slug} />;
  if (found.kind !== "ok") notFound();

  const e = found.event;
  const { scope, member } = await getViewer();
  const canEdit = scope !== null && canOperateOn(scope, found.chapterId);
  const registersHere = e.registrationMode === "open" || e.registrationMode === "approval";
  // Signed-in guests always see their own registration (and can cancel), even if the organizer
  // has since switched registration off.
  const regView = !e.draft && (registersHere || member) ? await getRegistrationView(e.id, e.capacity, member?.id ?? null) : null;
  const hasPlace = regView?.mine != null && ACTIVE_STATUSES.includes(regView.mine.status);
  const gate = registrationGate(
    { mode: e.registrationMode, status: e.draft ? "draft" : e.cancelled ? "cancelled" : "published", visibility: e.visibility, startKey: `${e.date}T${e.start}` },
    member ?? null,
    istNowKey(new Date()),
  );
  const nowKey = istNowKey(new Date());
  const isPast = `${e.date}T${e.end ?? addHours(e.start, 2)}` < nowKey;
  const started = `${e.date}T${e.start}` <= nowKey;
  const ticketCode = regView?.mine?.ticketCode ?? null;
  const ticket = ticketCode && !e.cancelled ? { code: ticketCode, svg: await ticketQrSvg(ticketCode) } : null;
  const blockedReason = regView?.mine?.status === "declined" ? "The organizers couldn't offer you a place at this event." : gate.ok ? null : gate.reason;
  const time = e.end ? `${formatTime(e.start)} – ${formatTime(e.end)}` : formatTime(e.start);
  const base = siteUrl();

  return (
    <div className="page-shell event-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/events">Events</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{e.title}</span>
        </nav>

        {e.draft && <p className="event-banner" role="status">Draft preview. Only organizers can see this page until it&rsquo;s published.</p>}
        {e.cancelled && <p className="event-banner is-cancelled" role="status">This event has been cancelled.</p>}

        <div className="event-layout">
          <div className={`event-cover is-${e.category}`} aria-hidden="true">
            <span>{EVENT_CATEGORIES[e.category]}</span>
            <strong>{e.title}</strong>
          </div>

          <div className="event-main">
            <span className="eyebrow">{EVENT_CATEGORIES[e.category].toUpperCase()}{e.visibility === "members" ? " · MEMBERS ONLY" : ""}</span>
            <h1>{e.title}</h1>
            <p className="event-summary">{e.summary}</p>

            <dl className="event-facts">
              <div><dt><CalendarDays size={17} aria-hidden="true" /><span className="sr-only">Date</span></dt><dd><strong>{longDate(e.date)}</strong></dd></div>
              <div><dt><Clock size={17} aria-hidden="true" /><span className="sr-only">Time</span></dt><dd>{time} <small>IST</small></dd></div>
              <div>
                <dt><MapPin size={17} aria-hidden="true" /><span className="sr-only">Place</span></dt>
                <dd>
                  {e.venue ? <strong>{e.venue}</strong> : <strong>{e.area}</strong>}
                  {e.address && <span>{e.address}</span>}
                  {e.venue && !e.address && <span>{e.area}</span>}
                  {!e.venue && !e.address && (
                    <span>{e.addressVisibility === "public" || canEdit || regView?.mine?.status === "confirmed" ? "Venue to be announced." : "The exact venue is shared with confirmed guests."}</span>
                  )}
                  {e.mapsUrl && <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-link">Open in Google Maps <ArrowUpRight size={14} aria-hidden="true" /></a>}
                </dd>
              </div>
              {e.hosts.length > 0 && <div><dt><UsersRound size={17} aria-hidden="true" /><span className="sr-only">Hosts</span></dt><dd>Hosted by {e.hosts.join(", ")}</dd></div>}
              {e.pricePaise !== null && (
                <div>
                  <dt><IndianRupee size={17} aria-hidden="true" /><span className="sr-only">Price</span></dt>
                  <dd>
                    <strong>{formatPrice(e.pricePaise, e.currency)} per person</strong>
                    <span>{refundRule(e.refundCutoffHours)}</span>
                  </dd>
                </div>
              )}
            </dl>

            <div className="event-actions">
              {regView && (registersHere || hasPlace) && !e.cancelled && !isPast ? (
                <RegisterCard
                  eventId={e.id}
                  slug={e.slug}
                  mode={e.registrationMode === "approval" ? "approval" : "open"}
                  questions={regView.questions}
                  blockedReason={blockedReason}
                  started={started}
                  ticket={ticket}
                  price={e.pricePaise !== null ? formatPrice(e.pricePaise, e.currency) : null}
                  testPayments={e.pricePaise !== null && isTestMode(razorpayConfig())}
                  signedIn={Boolean(member)}
                  mine={regView.mine}
                  confirmed={regView.confirmed}
                  capacity={regView.capacity}
                />
              ) : (
                <Registration event={e} isPast={isPast} />
              )}
              {!e.cancelled && !isPast && !e.draft && (
                <div className="event-calendar-links">
                  <CalendarPlus size={16} aria-hidden="true" />
                  <span>Add to calendar:</span>
                  <a href={googleCalendarUrl(e, base)} target="_blank" rel="noopener noreferrer" className="inline-link">Google</a>
                  <a href={`/events/${e.slug}/calendar.ics`} className="inline-link">Apple, Outlook (.ics)</a>
                </div>
              )}
              {canEdit && (
                <span className="event-edit-links">
                  <Link href={`/admin/events/${e.id}`} className="inline-link event-edit-link"><PencilLine size={15} aria-hidden="true" /> Edit this event</Link>
                  {registersHere && <Link href={`/admin/events/${e.id}/guests`} className="inline-link event-edit-link"><UsersRound size={15} aria-hidden="true" /> Guest list</Link>}
                </span>
              )}
            </div>
          </div>
        </div>

        {e.description && (
          <section className="event-about" aria-labelledby="event-about-heading">
            <h2 id="event-about-heading">About this event</h2>
            <Paragraphs text={e.description} />
          </section>
        )}
      </div>
    </div>
  );
}
