import { after } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { processOutbox } from "@/lib/email/outbox";
import { handleWebhook, processRefunds } from "@/lib/payments/store";

// Razorpay webhooks (subscribe to payment.captured, order.paid, refund.processed, refund.failed).
// The signature is checked on the raw body before anything is parsed.
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 256 * 1024;

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return new Response("not configured", { status: 503 });
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return new Response("too large", { status: 413 });
  const result = await handleWebhook(raw, request.headers.get("x-razorpay-signature"), request.headers.get("x-razorpay-event-id"));
  if (result.status === 200) {
    after(async () => {
      try {
        await processRefunds();
        await processOutbox();
      } catch (error) {
        console.error("[payments] follow-up after webhook failed; the cron will retry", error);
      }
    });
  }
  return new Response(result.note, { status: result.status });
}
