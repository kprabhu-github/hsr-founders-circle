import { NextResponse, type NextRequest } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { setReminderPreference, stopUpdates } from "@/lib/email/reminders";
import { emailTokenSecret, readUnsubscribeToken } from "@/lib/email/tokens";

// One-click unsubscribe (RFC 8058): mail apps POST here from the List-Unsubscribe header.
// A plain visit (GET) goes to the page, which asks before changing anything, so link scanners
// that open URLs can't unsubscribe people by accident.
export async function POST(request: NextRequest) {
  const target = readUnsubscribeToken(request.nextUrl.searchParams.get("t") ?? "", emailTokenSecret());
  if (!target || !isDatabaseConfigured()) return new Response("Invalid link", { status: 400 });
  const done = target.kind === "reminders" ? await setReminderPreference(target.id, false) : await stopUpdates(target.id);
  return done ? new Response("Unsubscribed", { status: 200 }) : new Response("Not found", { status: 404 });
}

export function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/email/unsubscribe";
  return NextResponse.redirect(url);
}
