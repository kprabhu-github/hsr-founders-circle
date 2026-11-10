import { timingSafeEqual } from "node:crypto";
import { isDatabaseConfigured } from "@/lib/db";
import { processOutbox, purgeOldBodies } from "@/lib/email/outbox";
import { queueReminders } from "@/lib/email/reminders";
import { emailConfig } from "@/lib/email/resend";
import { checkSentRefunds, processRefunds, reconcileOrders, sweepExpiredHolds } from "@/lib/payments/store";

// Called by Hostinger's cron every 15 minutes:
//   curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://foundercircle.org.in/api/cron/events
// Queues reminders, sends anything due (including retries), and clears old email bodies.
export const dynamic = "force-dynamic";
export const maxDuration = 120;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (secret.length < 16 || Buffer.byteLength(given) !== Buffer.byteLength(secret)) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(secret));
}

async function run(request: Request) {
  if (!authorized(request)) return Response.json({ ok: false }, { status: 401 });
  if (!isDatabaseConfigured()) return Response.json({ ok: true, note: "no database configured" });
  // Each step runs on its own, so one failure never stops the others (they all retry next run).
  const step = async <T,>(name: string, fn: () => Promise<T>): Promise<T | "error"> => {
    try {
      return await fn();
    } catch (error) {
      console.error(`[cron] ${name} failed`, error);
      return "error";
    }
  };
  // Payments run whether or not email is on: settle anything missed, release holds, send refunds.
  const reconciled = await step("reconcile payments", () => reconcileOrders());
  const holdsReleased = await step("release holds", () => sweepExpiredHolds());
  const refunds = await step("refunds", () => processRefunds());
  const refundsChecked = await step("check refunds", () => checkSentRefunds());
  // Old bodies are cleared even while email is switched off.
  const purged = await step("purge email bodies", () => purgeOldBodies());
  const payments = { reconciled, holdsReleased, refunds, refundsChecked, purged };
  if (!emailConfig()) return Response.json({ ok: true, ...payments, note: "email is not configured; nothing sent" }, { headers: { "Cache-Control": "no-store" } });
  const reminders = await step("reminders", () => queueReminders());
  const sent = await step("send email", () => processOutbox(50));
  return Response.json({ ok: true, ...payments, reminders, sent }, { headers: { "Cache-Control": "no-store" } });
}

export const GET = run;
export const POST = run;
