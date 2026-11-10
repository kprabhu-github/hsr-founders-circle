import Link from "next/link";
import { Plus } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import AdminShell from "@/components/circle-connect/AdminShell";
import { formatTime } from "@/lib/events/calendar";
import { listEventsForScope } from "@/lib/events/store";
import { EVENTS_EYEBROW, requireOrganizer } from "./shared";

export const metadata = { title: "Manage events" };
export const dynamic = "force-dynamic";

const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const STATUS_LABEL = { draft: "Draft", published: "Published", cancelled: "Cancelled" } as const;
const STATUS_TONE = { draft: "awaiting_recipient", published: "intro_sent", cancelled: "closed" } as const;

export default async function AdminEventsPage() {
  const access = await requireOrganizer("/admin/events");
  if ("screen" in access) return access.screen;
  const events = await listEventsForScope(access.scope);

  return (
    <>
      <AccountBar member={access.member} />
      <AdminShell crumbs={[{ label: "Events" }]} title="Events" eyebrow={EVENTS_EYEBROW} intro={<>Create, publish and cancel Circle events{access.scope.global ? "" : " for your chapter"}. <Link href="/events" className="inline-link">View the public calendar</Link></>}>
        <div className="cc-actions"><Link href="/admin/events/new" className="button button-red"><Plus size={16} aria-hidden="true" /> New event</Link></div>
        <div className="tool-table-wrap">
          <table className="cc-table">
            <caption className="visually-hidden">Events you can manage</caption>
            <thead><tr><th scope="col">Event</th><th scope="col">Date</th><th scope="col">Chapter</th><th scope="col">Who can see</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {events.length === 0 ? <tr><td colSpan={5} className="cc-table-empty">No events yet. Create the first one.</td></tr> : events.map((e) => (
                <tr key={e.id}>
                  <th scope="row"><Link href={`/admin/events/${e.id}`} className="inline-link">{e.title}</Link></th>
                  <td>{day(e.date)}, {formatTime(e.start)}</td>
                  <td>{e.chapterName ?? "Network-wide"}</td>
                  <td>{e.visibility === "members" ? "Members" : "Everyone"}</td>
                  <td><span className={`cc-status is-${STATUS_TONE[e.status]}`}>{STATUS_LABEL[e.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminShell>
    </>
  );
}
