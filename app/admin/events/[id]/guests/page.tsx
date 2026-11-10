import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, ScanLine } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import AdminShell from "@/components/circle-connect/AdminShell";
import GuestActions from "@/components/events/GuestActions";
import { STATUS_LABEL, formatAnswer, type RegistrationStatus } from "@/lib/events/registration";
import { getGuestList } from "@/lib/events/registrations-store";
import { listAnnouncements } from "@/lib/email/announcements";
import { isEmailConfigured } from "@/lib/email/resend";
import AnnouncementPanel from "@/components/events/AnnouncementPanel";
import { EVENTS_EYEBROW, requireOrganizer } from "../../shared";

export const metadata = { title: "Guest list" };
export const dynamic = "force-dynamic";

const FILTERS: (RegistrationStatus | "all")[] = ["all", "pending", "awaiting_payment", "confirmed", "waitlisted", "declined", "cancelled"];
const FILTER_LABEL = { all: "Everyone", pending: "To approve", awaiting_payment: "Paying", confirmed: "Confirmed", waitlisted: "Waitlist", declined: "Declined", cancelled: "Cancelled" } as const;
const TONE: Record<RegistrationStatus, string> = { pending: "awaiting_recipient", awaiting_payment: "awaiting_recipient", confirmed: "intro_sent", waitlisted: "awaiting_recipient", declined: "closed", cancelled: "closed" };

const PAYMENT_LABEL: Record<string, string> = {
  // Orders
  created: "Payment started", attempted: "Payment confirming", paid: "Paid", failed: "Payment didn't start",
  // Payments
  applied: "Paid", forfeited: "Paid, kept (cancelled outside the refund window)", refund_pending: "Refund pending", refund_sent: "Refund sent",
  refunded: "Refunded", refund_failed: "Refund failed: check Razorpay",
};

const when = (d: Date) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function GuestListPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ status?: string }> }) {
  const { id } = await params;
  const access = await requireOrganizer(`/admin/events/${id}/guests`);
  if ("screen" in access) return access.screen;
  const [list, announcements] = await Promise.all([getGuestList(access.scope, id), listAnnouncements(access.scope, id)]);
  if (!list || !announcements) notFound();

  const requested = (await searchParams).status;
  const filter = FILTERS.includes(requested as RegistrationStatus) ? (requested as RegistrationStatus) : "all";
  const guests = filter === "all" ? list.guests : list.guests.filter((g) => g.status === filter);
  const { counts, event } = list;

  return (
    <>
      <AccountBar member={access.member} />
      <AdminShell
        crumbs={[{ href: "/admin/events", label: "Events" }, { href: `/admin/events/${event.id}`, label: event.title }, { label: "Guests" }]}
        title="Guest list"
        eyebrow={EVENTS_EYEBROW}
        intro={<>{event.title}. <Link href={`/events/${event.slug}`} className="inline-link">View the event page</Link></>}
      >
        <dl className="guest-counts">
          <div><dt>Confirmed</dt><dd>{counts.confirmed}{event.capacity !== null && <small> / {event.capacity}</small>}</dd></div>
          <div><dt>Waitlist</dt><dd>{counts.waitlisted}</dd></div>
          <div><dt>To approve</dt><dd>{counts.pending}</dd></div>
          <div><dt>Checked in</dt><dd>{list.guests.filter((g) => g.status === "confirmed" && g.checkedInAt).length}</dd></div>
        </dl>
        {event.mode !== "open" && event.mode !== "approval" && (
          <p className="cc-note">Registration on this site is off for this event, so no new sign-ups will arrive here. Existing registrations are kept.</p>
        )}

        <div className="guest-toolbar">
          <nav className="cc-tabs is-small" aria-label="Filter guests">
            {FILTERS.map((f) => (
              <Link key={f} href={f === "all" ? `/admin/events/${event.id}/guests` : `/admin/events/${event.id}/guests?status=${f}`} aria-current={f === filter ? "page" : undefined}>
                {FILTER_LABEL[f]}{f !== "all" && ` (${counts[f]})`}
              </Link>
            ))}
          </nav>
          <span className="guest-toolbar-actions">
            <Link href={`/admin/events/${event.id}/checkin`} className="button button-red"><ScanLine size={15} aria-hidden="true" /> Check-in</Link>
            <a href={`/admin/events/${event.id}/guests.csv`} className="button button-light" download><Download size={15} aria-hidden="true" /> Download CSV</a>
          </span>
        </div>

        <div className="tool-table-wrap">
          <table className="cc-table">
            <caption className="visually-hidden">Guests: {FILTER_LABEL[filter]}</caption>
            <thead><tr><th scope="col">Guest</th><th scope="col">Status</th><th scope="col">Registered</th>{list.questions.length > 0 && <th scope="col">Answers</th>}<th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {guests.length === 0 ? <tr><td colSpan={list.questions.length > 0 ? 5 : 4} className="cc-table-empty">No one here yet.</td></tr> : guests.map((g) => (
                <tr key={g.id}>
                  <th scope="row">{g.name}<small className="guest-email">{g.email}</small></th>
                  <td>
                    <span className={`cc-status is-${TONE[g.status]}`}>{STATUS_LABEL[g.status]}</span>
                    {g.status === "confirmed" && g.checkedInAt && <small className="guest-email">Checked in {when(g.checkedInAt)}</small>}
                    {g.walkIn && <small className="guest-email">Walk-in</small>}
                    {g.payment && PAYMENT_LABEL[g.payment] && <small className="guest-email">{PAYMENT_LABEL[g.payment]}</small>}
                  </td>
                  <td>{when(g.registeredAt)}</td>
                  {list.questions.length > 0 && (
                    <td>
                      <dl className="guest-answers">
                        {list.questions.map((q) => {
                          const a = formatAnswer(q, g.answers);
                          return a ? <div key={q.id}><dt>{q.label}</dt><dd>{a}</dd></div> : null;
                        })}
                      </dl>
                    </td>
                  )}
                  <td><GuestActions eventId={event.id} registrationId={g.id} name={g.name} status={g.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <section className="cc-section announce-section" aria-labelledby="announce-h">
          <h2 id="announce-h">Message guests</h2>
          <AnnouncementPanel
            eventId={event.id}
            meId={access.member.id}
            emailReady={isEmailConfigured()}
            optedIn={announcements.optedIn}
            items={announcements.items.map((a) => ({ id: a.id, subject: a.subject, body: a.body, audience: a.audience, status: a.status, createdBy: a.createdBy, createdByName: a.createdByName, approvedByName: a.approvedByName, sentCount: a.sentCount, when: when(a.sentAt ?? a.createdAt) }))}
          />
        </section>
      </AdminShell>
    </>
  );
}
