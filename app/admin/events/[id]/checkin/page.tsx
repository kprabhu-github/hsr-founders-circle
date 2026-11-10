import Link from "next/link";
import { notFound } from "next/navigation";
import AccountBar from "@/components/AccountBar";
import AdminShell from "@/components/circle-connect/AdminShell";
import CheckInDesk from "@/components/events/CheckInDesk";
import { istNowKey } from "@/lib/events/calendar";
import { WINDOW_MESSAGE, checkInWindow, parseTicketInput } from "@/lib/events/checkin";
import { getDoorList } from "@/lib/events/checkin-store";
import { EVENTS_EYEBROW, requireOrganizer } from "../../shared";

export const metadata = { title: "Check-in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CheckInPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const { id } = await params;
  const access = await requireOrganizer(`/admin/events/${id}/checkin`);
  if ("screen" in access) return access.screen;
  const door = await getDoorList(access.scope, id);
  if (!door) notFound();
  const window = checkInWindow(door.startKey, istNowKey(new Date()));
  const closedReason = door.status === "cancelled" ? "This event was cancelled." : door.status !== "published" ? "This event isn't published, so there's no door list yet." : window === "open" ? null : WINDOW_MESSAGE[window];
  const initialCode = parseTicketInput((await searchParams).t ?? "");

  return (
    <>
      <AccountBar member={access.member} />
      <AdminShell
        crumbs={[{ href: "/admin/events", label: "Events" }, { href: `/admin/events/${id}`, label: door.title }, { label: "Check-in" }]}
        title="Check-in"
        eyebrow={EVENTS_EYEBROW}
        intro={<>{door.title}. <Link href={`/admin/events/${id}/guests`} className="inline-link">Full guest list</Link></>}
      >
        <CheckInDesk
          eventId={id}
          capacity={door.capacity}
          closedReason={closedReason}
          initialCode={initialCode}
          guests={door.guests.map((g) => ({ id: g.id, name: g.name, email: g.email, checkedIn: g.checkedInAt !== null, walkIn: g.walkIn }))}
        />
      </AdminShell>
    </>
  );
}
