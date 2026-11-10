import "server-only";
import { after } from "next/server";
import { processOutbox } from "./outbox";
import { emailConfig } from "./resend";
import { processRefunds } from "../payments/store";
import { razorpayConfig } from "../payments/razorpay";

/**
 * After a change is saved, send its refunds and emails once the response has gone out.
 * The cron catches anything missed.
 */
export function sendQueuedSoon(): void {
  if (!emailConfig() && !razorpayConfig()) return;
  after(async () => {
    try {
      if (razorpayConfig()) await processRefunds();
      if (emailConfig()) await processOutbox();
    } catch (error) {
      console.error("[email] follow-up after a change failed; the cron will retry", error);
    }
  });
}
