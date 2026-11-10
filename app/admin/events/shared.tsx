import type { ReactNode } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember, type CurrentMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getEventScope, type EventScope } from "@/lib/events/access";

export const EVENTS_EYEBROW = "EVENTS · ORGANIZERS";

export function NotAnOrganizer() {
  return (
    <div className="page-shell cc-shell">
      <div className="container">
        <div className="cc-empty">
          <ShieldAlert size={26} aria-hidden="true" />
          <h1>Event organizers only</h1>
          <p>Managing events needs the Super Admin, Chapter Admin or Organizer role. Ask a Super Admin if you should have access.</p>
          <Link href="/member" className="button button-light">Back to the member portal</Link>
        </div>
      </div>
    </div>
  );
}

/** Signed-in organizer for an admin events page, or the screen to show instead. */
export async function requireOrganizer(returnTo: string): Promise<{ member: CurrentMember; scope: EventScope } | { screen: ReactNode }> {
  const member = await requireMember(returnTo);
  if (!isDatabaseConfigured()) return { screen: <><AccountBar member={member} /><CircleConnectUnavailable /></> };
  const scope = await getEventScope(member.id);
  if (!scope) return { screen: <><AccountBar member={member} /><NotAnOrganizer /></> };
  return { member, scope };
}
