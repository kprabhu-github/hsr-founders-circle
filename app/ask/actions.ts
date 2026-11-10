"use server";

import { headers } from "next/headers";
import { AiToolError, isAiConfigured } from "@/lib/idea-tools/ai/claude.server";
import { HOUR_MS, RateLimiter, readLimit } from "@/lib/idea-tools/rate-limit";
import { askConcierge, type ConciergeAnswer } from "@/lib/concierge/concierge.server";
import { isAssistantEnabled, validateQuestion } from "@/lib/concierge/prompt";

// Public and anonymous, so limits are per visitor IP plus a site-wide hourly cap that keeps
// a burst from running up the API bill. Held in memory on one server (see PENDING.md).

export type AskResult =
  | { status: "ok"; data: ConciergeAnswer }
  | { status: "not_configured" }
  | { status: "limited"; retryMinutes: number }
  | { status: "invalid"; message: string }
  | { status: "error"; message: string };

const limiter = new RateLimiter();
const PER_VISITOR = { max: readLimit(process.env.ASSISTANT_HOURLY_LIMIT, 20), windowMs: HOUR_MS };
const SITE_WIDE = { max: readLimit(process.env.ASSISTANT_HOURLY_SITE_LIMIT, 200), windowMs: HOUR_MS };

// Which request header carries the visitor's address depends on the host. By default we use the
// last X-Forwarded-For entry (the one the hosting proxy appended). If the host sets its own header,
// name it in CLIENT_IP_HEADER. The site-wide cap still bounds cost if the address can be faked.
async function visitorKey(): Promise<string> {
  const h = await headers();
  const custom = process.env.CLIENT_IP_HEADER?.trim().toLowerCase();
  const raw = custom ? h.get(custom) : h.get("x-forwarded-for");
  const ip = (raw ?? "").split(",").map((s) => s.trim()).filter(Boolean).at(-1) || h.get("x-real-ip") || "unknown";
  return `ask:${ip.slice(0, 64)}`;
}

export async function askAction(raw: unknown): Promise<AskResult> {
  if (!isAiConfigured() || !isAssistantEnabled()) return { status: "not_configured" };
  const input = validateQuestion(raw);
  if (!input.ok) return { status: "invalid", message: input.message };

  const key = await visitorKey();
  const own = limiter.take(key, PER_VISITOR);
  if (!own.ok) return { status: "limited", retryMinutes: Math.max(1, Math.ceil(own.retryAfterMs / 60_000)) };
  const site = limiter.take("ask:site", SITE_WIDE);
  if (!site.ok) {
    limiter.refund(key);
    return { status: "limited", retryMinutes: Math.max(1, Math.ceil(site.retryAfterMs / 60_000)) };
  }

  try {
    return { status: "ok", data: await askConcierge(input.data) };
  } catch (error) {
    // Only give the use back when the API never produced output (busy, server error, network);
    // a refusal or an over-long answer was still billed, so it counts.
    if (error instanceof AiToolError && error.reason === "upstream") {
      limiter.refund(key);
      limiter.refund("ask:site");
    }
    console.error("[ask] assistant failed", { reason: error instanceof AiToolError ? error.reason : "unknown", error });
    return { status: "error", message: error instanceof AiToolError ? error.message : "Something went wrong. Please try again." };
  }
}
