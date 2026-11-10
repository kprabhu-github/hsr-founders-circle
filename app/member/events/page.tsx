import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronRight } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { formatTime, istNowKey } from "@/lib/events/calendar";
import { STATUS_LABEL } from "@/lib/events/registration";
import { listMyRegistrations, type MyEventRow } from "@/lib/events/registrations-store";
import { getReminderPreference } from "@/lib/email/reminders";
import ReminderToggle from "@/components/events/ReminderToggle";

export const metadata = { title: "My events" };
export const dynamic = "force-dynamic";

const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function EventRowCard({ e }: { e: MyEventRow }) {
  const status = e.eventStatus === "cancelled" ? "Event cancelled" : STATUS_LABEL[e.status];
  const tone = e.eventStatus === "cancelled" ? "closed" : e.status === "confirmed" ? "intro_sent" : e.status === "pending" || e.status === "waitlisted" || e.status === "awaiting_payment" ? "awaiting_recipient" : "closed";
  return (
    <article className="cc-item">
      <div className="cc-item-head">
        <span className="cc-purpose">{day(e.date)} · {formatTime(e.start)}{e.end ? ` – ${formatTime(e.end)}` : ""} · {e.area}</span>
        <span className={`cc-status is-${tone}`}>{status}</span>
      </div>
      <h3 className="my-event-title"><Link href={`/events/${e.slug}`} className="inline-link">{e.title} <ArrowUpRight size={15} aria-hidden="true" /></Link></h3>
    </article>
  );
}

export default async function MyEventsPage() {
  const member = await requireMember("/member/events");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const [all, reminders] = await Promise.all([listMyRegistrations(member.id), getReminderPreference(member.id)]);
  const now = istNowKey(new Date());
  const upcoming = all.filter((e) => `${e.date}T${e.end ?? e.start}` >= now).toReversed();
  const past = all.filter((e) => `${e.date}T${e.end ?? e.start}` < now);

  return (
    <>
      <AccountBar member={member} />
      <div className="page-shell cc-shell">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/member">Member portal</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">My events</span>
          </nav>
          <header className="cc-header">
            <span className="eyebrow">MY EVENTS</span>
            <h1>Your Circle events</h1>
            <p>Events you&rsquo;ve registered for. Open an event to see the venue, add it to your calendar or cancel your place.</p>
          </header>
          <section className="cc-section" aria-labelledby="upcoming-h">
            <h2 id="upcoming-h">Coming up</h2>
            {upcoming.length === 0
              ? <p className="cc-note"><CalendarDays size={15} aria-hidden="true" /> Nothing yet. <Link href="/events" className="inline-link">Browse events</Link></p>
              : <div className="cc-list">{upcoming.map((e) => <EventRowCard key={e.slug} e={e} />)}</div>}
          </section>
          <section className="cc-section" aria-labelledby="email-h">
            <h2 id="email-h">Emails</h2>
            <ReminderToggle initial={reminders} />
          </section>
          {past.length > 0 && (
            <section className="cc-section" aria-labelledby="past-h">
              <h2 id="past-h">Past</h2>
              <div className="cc-list">{past.map((e) => <EventRowCard key={e.slug} e={e} />)}</div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
