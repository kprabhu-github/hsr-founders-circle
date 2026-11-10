import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ScanLine, UsersRound } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import AdminShell from "@/components/circle-connect/AdminShell";
import EventEditor, { EventStatusControls } from "@/components/events/EventEditor";
import { getEventForEdit, listChaptersForScope } from "@/lib/events/store";
import { isPaymentsConfigured } from "@/lib/payments/razorpay";
import { EVENTS_EYEBROW, requireOrganizer } from "../shared";

export const metadata = { title: "Edit event" };
export const dynamic = "force-dynamic";

const STATUS_NOTE = {
  draft: "Draft: only organizers can see it.",
  published: "Published: it shows on the events calendar.",
  cancelled: "Cancelled: it stays on the calendar, marked as cancelled.",
} as const;

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await requireOrganizer(`/admin/events/${id}`);
  if ("screen" in access) return access.screen;
  const [event, chapters] = await Promise.all([getEventForEdit(access.scope, id), listChaptersForScope(access.scope)]);
  if (!event) notFound();

  return (
    <>
      <AccountBar member={access.member} />
      <AdminShell
        crumbs={[{ href: "/admin/events", label: "Events" }, { label: event.values.title }]}
        title={event.values.title}
        eyebrow={EVENTS_EYEBROW}
        intro={<>{STATUS_NOTE[event.status]} <Link href={`/events/${event.slug}`} className="inline-link">{event.status === "draft" ? "Preview the page" : "View the page"} <ArrowUpRight size={14} aria-hidden="true" /></Link></>}
      >
        <section className="cc-section" aria-labelledby="status-h">
          <h2 id="status-h">Status</h2>
          <EventStatusControls eventId={event.id} status={event.status} />
          {(event.values.registrationMode === "open" || event.values.registrationMode === "approval") && (
            <p className="guest-link">
              <Link href={`/admin/events/${event.id}/guests`} className="inline-link"><UsersRound size={15} aria-hidden="true" /> Guest list and approvals</Link>
              <Link href={`/admin/events/${event.id}/checkin`} className="inline-link"><ScanLine size={15} aria-hidden="true" /> Check-in at the door</Link>
            </p>
          )}
        </section>
        <section className="cc-section" aria-labelledby="details-h">
          <h2 id="details-h">Details</h2>
          {event.status === "cancelled"
            ? <p className="cc-note">Cancelled events can&rsquo;t be edited.</p>
            : <EventEditor key={event.status} eventId={event.id} sequence={event.sequence} initial={event.values} chapters={chapters} allowNoChapter={access.scope.global} paymentsReady={isPaymentsConfigured()} />}
        </section>
      </AdminShell>
    </>
  );
}
