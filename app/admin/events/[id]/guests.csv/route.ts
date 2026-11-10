import { getCurrentMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getEventScope } from "@/lib/events/access";
import { STATUS_LABEL, formatAnswer, toCsv } from "@/lib/events/registration";
import { getGuestList } from "@/lib/events/registrations-store";

// Organizers in scope only. The file contains names and emails, so it's never cached.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isDatabaseConfigured()) return new Response("Not available", { status: 503 });
  const member = await getCurrentMember();
  if (!member || member.status === "suspended" || member.status === "deleted") return new Response("Sign in first", { status: 401 });
  const scope = await getEventScope(member.id);
  if (!scope) return new Response("Organizers only", { status: 403 });
  const { id } = await params;
  const list = await getGuestList(scope, id);
  if (!list) return new Response("Not found", { status: 404 });

  const header = ["Name", "Email", "Status", "Payment", "Registered (IST)", "Checked in (IST)", "Walk-in", ...list.questions.map((q) => q.label)];
  const body = list.guests.map((g) => [
    g.name, g.email, STATUS_LABEL[g.status], g.payment ?? "",
    new Date(g.registeredAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    g.status === "confirmed" && g.checkedInAt ? new Date(g.checkedInAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "",
    g.walkIn ? "Yes" : "",
    ...list.questions.map((q) => formatAnswer(q, g.answers)),
  ]);
  return new Response(toCsv([header, ...body]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${list.event.slug}-guests.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
