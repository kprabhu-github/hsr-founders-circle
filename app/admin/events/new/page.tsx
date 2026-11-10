import AccountBar from "@/components/AccountBar";
import AdminShell from "@/components/circle-connect/AdminShell";
import EventEditor from "@/components/events/EventEditor";
import type { EventFormValues } from "@/lib/events/input";
import { listChaptersForScope } from "@/lib/events/store";
import { isPaymentsConfigured } from "@/lib/payments/razorpay";
import { EVENTS_EYEBROW, requireOrganizer } from "../shared";

export const metadata = { title: "New event" };
export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  const access = await requireOrganizer("/admin/events/new");
  if ("screen" in access) return access.screen;
  const chapters = await listChaptersForScope(access.scope);

  const blank: EventFormValues = {
    chapterId: chapters[0]?.id ?? "",
    title: "", category: "breakfast", summary: "", description: "",
    date: "", start: "", end: "",
    area: "HSR Layout, Bengaluru", venueName: "", venueAddress: "", mapsUrl: "", addressVisibility: "confirmed",
    capacity: "", registrationMode: "closed", rsvpUrl: "", visibility: "public", hosts: [], price: "", refundCutoffHours: "choose",
  };

  return (
    <>
      <AccountBar member={access.member} />
      <AdminShell crumbs={[{ href: "/admin/events", label: "Events" }, { label: "New event" }]} title="New event" eyebrow={EVENTS_EYEBROW} intro="It's saved as a draft first. Only organizers see a draft until you publish it.">
        <EventEditor eventId={null} sequence={null} initial={blank} chapters={chapters} allowNoChapter={access.scope.global} paymentsReady={isPaymentsConfigured()} />
      </AdminShell>
    </>
  );
}
