import { buildCalendar } from "@/lib/events/ics";
import { listPublicEvents, recentEventsFrom } from "@/lib/events/store";
import { isDatabaseConfigured } from "@/lib/db";
import { siteUrl } from "@/lib/site-url";

// Subscribable calendar of public Circle events. Calendar apps fetch it without signing in,
// so members-only events are never included. Past events older than 60 days are left out.
export const dynamic = "force-dynamic";

const KEEP_PAST_DAYS = 60;

export async function GET() {
  const events = isDatabaseConfigured() ? await listPublicEvents({ isMember: false, scope: null }, recentEventsFrom(new Date(), KEEP_PAST_DAYS)) : [];
  return new Response(buildCalendar(events, { siteUrl: siteUrl(), name: "Founder Circle events" }), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      // Short, so a change (an event made members-only, an address hidden) leaves caches quickly.
      "Cache-Control": "public, max-age=300",
    },
  });
}
