import Link from "next/link";
import { redirect } from "next/navigation";
import { Ticket } from "lucide-react";
import { getCurrentMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getEventScope } from "@/lib/events/access";
import { parseTicketInput } from "@/lib/events/checkin";
import { findTicketEvent } from "@/lib/events/checkin-store";

// The link inside every QR ticket. An organizer who scans it with a phone's own camera app lands
// on that event's check-in screen with the code filled in. Anyone else just sees what it is:
// nothing about the guest or the event is shown.
export const metadata = { title: "Ticket", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function TicketLinkPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = parseTicketInput(raw);
  if (code && isDatabaseConfigured()) {
    const member = await getCurrentMember().catch(() => null);
    const scope = member && member.status !== "suspended" && member.status !== "deleted" ? await getEventScope(member.id) : null;
    if (scope) {
      const found = await findTicketEvent(scope, code);
      if (found) redirect(`/admin/events/${found.eventId}/checkin?t=${code}`);
    }
  }
  return (
    <div className="page-shell">
      <div className="container event-locked">
        <Ticket size={26} aria-hidden="true" />
        <h1>This is a Founder Circle event ticket</h1>
        <p>Show it to an organizer at the door. Organizers: sign in, then scan it again to check the guest in.</p>
        <div className="event-locked-actions">
          <Link href={code ? `/login?next=${encodeURIComponent(`/checkin/${code}`)}` : "/login"} className="button button-red">Organizer sign-in</Link>
          <Link href="/member/events" className="button button-light">My events</Link>
        </div>
      </div>
    </div>
  );
}
