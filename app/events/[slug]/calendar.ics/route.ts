import { buildCalendar } from "@/lib/events/ics";
import { getEventBySlug } from "@/lib/events/store";
import { getViewer } from "@/lib/events/viewer";
import { isDatabaseConfigured } from "@/lib/db";
import { siteUrl } from "@/lib/site-url";

// One event as an .ics file for "Add to calendar". Same visibility rules as the event page.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!isDatabaseConfigured()) return new Response("Not found", { status: 404 });
  const { slug } = await params;
  const found = await getEventBySlug(slug, await getViewer());
  if (found.kind !== "ok" || found.event.draft) return new Response("Not found", { status: 404 });
  const body = buildCalendar([found.event], { siteUrl: siteUrl(), name: found.event.title });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${found.event.slug}.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}
