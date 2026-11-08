"use server";

import { getCurrentMember } from "@/lib/auth/session";
import { AiToolError, isAiConfigured, runAiTool } from "@/lib/idea-tools/ai/claude.server";
import { validateAiInput, type AiToolKind, type AiToolOutput } from "@/lib/idea-tools/ai/schemas";
import { DAY_MS, HOUR_MS, RateLimiter, readLimit } from "@/lib/idea-tools/rate-limit";
import { RedditError, isRedditConfigured, searchReddit } from "@/lib/idea-tools/reddit/reddit.server";
import { rankPainPoints, summariseSignals, validateRedditInput, type ScoredPost } from "@/lib/idea-tools/reddit/pain";

export type ToolActionResult<T> =
  | { status: "ok"; data: T; remaining: number }
  | { status: "signed_out" }
  | { status: "not_configured" }
  | { status: "limited"; retryMinutes: number }
  | { status: "invalid"; message: string }
  | { status: "error"; message: string };

const BLOCKED = new Set(["suspended", "deleted"]);
const AI_KINDS: ReadonlySet<AiToolKind> = new Set(["idea-validator", "competition-analyzer", "audience-finder"]);

// One limiter per server process. Limits are per member per day, plus a site-wide hourly
// cap so a burst can't run up the API bill.
const limiter = new RateLimiter();
const AI_PER_MEMBER = { max: readLimit(process.env.AI_TOOLS_DAILY_LIMIT, 5), windowMs: DAY_MS };
const AI_SITE_WIDE = { max: readLimit(process.env.AI_TOOLS_HOURLY_SITE_LIMIT, 60), windowMs: HOUR_MS };
const REDDIT_PER_MEMBER = { max: readLimit(process.env.REDDIT_TOOL_DAILY_LIMIT, 20), windowMs: DAY_MS };

const minutes = (ms: number) => Math.max(1, Math.ceil(ms / 60_000));

async function activeMemberId(): Promise<string | null> {
  const member = await getCurrentMember();
  return member && !BLOCKED.has(member.status) ? String(member.id) : null;
}

export async function runAiToolAction(kind: AiToolKind, raw: Record<string, unknown>): Promise<ToolActionResult<AiToolOutput>> {
  if (!AI_KINDS.has(kind)) return { status: "invalid", message: "Unknown tool." };
  const memberId = await activeMemberId();
  if (!memberId) return { status: "signed_out" };
  if (!isAiConfigured()) return { status: "not_configured" };

  const input = validateAiInput(raw);
  if (!input.ok) return { status: "invalid", message: input.message };

  const memberKey = `ai:${memberId}`;
  const own = limiter.take(memberKey, AI_PER_MEMBER);
  if (!own.ok) return { status: "limited", retryMinutes: minutes(own.retryAfterMs) };
  const site = limiter.take("ai:site", AI_SITE_WIDE);
  if (!site.ok) {
    limiter.refund(memberKey);
    return { status: "limited", retryMinutes: minutes(site.retryAfterMs) };
  }

  try {
    return { status: "ok", data: await runAiTool(kind, input.data), remaining: own.remaining };
  } catch (error) {
    // Don't charge the member for our failures; a refusal still counts as a use.
    if (!(error instanceof AiToolError && error.reason === "refused")) {
      limiter.refund(memberKey);
      limiter.refund("ai:site");
    }
    console.error("[tools] AI tool failed", { kind, memberId, reason: error instanceof AiToolError ? error.reason : "unknown", error });
    return { status: "error", message: error instanceof AiToolError ? error.message : "Something went wrong. Please try again." };
  }
}

export interface RedditFinding { posts: ScoredPost[]; signals: { label: string; count: number }[]; searched: number }

export async function findRedditProblemsAction(raw: Record<string, unknown>): Promise<ToolActionResult<RedditFinding>> {
  const memberId = await activeMemberId();
  if (!memberId) return { status: "signed_out" };
  if (!isRedditConfigured()) return { status: "not_configured" };

  const input = validateRedditInput(raw);
  if (!input.ok) return { status: "invalid", message: input.message };

  const key = `reddit:${memberId}`;
  const own = limiter.take(key, REDDIT_PER_MEMBER);
  if (!own.ok) return { status: "limited", retryMinutes: minutes(own.retryAfterMs) };

  try {
    const results = await searchReddit(input.query, input.subreddit);
    const posts = rankPainPoints(results);
    return { status: "ok", data: { posts, signals: summariseSignals(posts), searched: results.length }, remaining: own.remaining };
  } catch (error) {
    limiter.refund(key);
    console.error("[tools] Reddit search failed", { memberId, error });
    return { status: "error", message: error instanceof RedditError ? error.message : "Something went wrong. Please try again." };
  }
}
