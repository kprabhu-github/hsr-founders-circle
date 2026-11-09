"use server";

import { getCurrentMember } from "@/lib/auth/session";
import { AiToolError, isAiConfigured, runAiTool, runStructured } from "@/lib/idea-tools/ai/claude.server";
import { RAISE_SCHEMAS, validateRaiseInput, type RaiseAiKind, type RaiseAiOutput } from "@/lib/idea-tools/raise-ai/schemas";
import { raiseSystemPrompt, raiseUserPrompt } from "@/lib/idea-tools/raise-ai/prompts";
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

  return withAiQuota(memberId, kind, () => runAiTool(kind, input.data));
}

/** Business plan, pitch coach, investor update, pitch deck and term-sheet explainer. */
export async function runRaiseAiAction(kind: RaiseAiKind, raw: Record<string, unknown>): Promise<ToolActionResult<RaiseAiOutput>> {
  const memberId = await activeMemberId();
  if (!memberId) return { status: "signed_out" };
  if (!isAiConfigured()) return { status: "not_configured" };

  const input = validateRaiseInput(kind, raw);
  if (!input.ok) return { status: "invalid", message: input.message };
  const data = input.data;

  return withAiQuota(memberId, data.kind, async () => {
    const output = await runStructured(RAISE_SCHEMAS[data.kind], raiseSystemPrompt(data.kind), raiseUserPrompt(data));
    return { kind: data.kind, data: output } as RaiseAiOutput;
  });
}

/**
 * Every AI tool shares one quota: a daily allowance per member plus a site-wide hourly cap,
 * so a burst can't run up the API bill. Our own failures are refunded; a refusal counts.
 */
async function withAiQuota<T>(memberId: string, kind: string, run: () => Promise<T>): Promise<ToolActionResult<T>> {
  const memberKey = `ai:${memberId}`;
  const own = limiter.take(memberKey, AI_PER_MEMBER);
  if (!own.ok) return { status: "limited", retryMinutes: minutes(own.retryAfterMs) };
  const site = limiter.take("ai:site", AI_SITE_WIDE);
  if (!site.ok) {
    limiter.refund(memberKey);
    return { status: "limited", retryMinutes: minutes(site.retryAfterMs) };
  }

  try {
    return { status: "ok", data: await run(), remaining: own.remaining };
  } catch (error) {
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
