import "server-only";
import { z } from "zod";
import type { RedditPost } from "./pain";

// Official Reddit Data API with an app-only OAuth token (no user login, no scraping).
// Reddit requires a descriptive User-Agent; set REDDIT_USER_AGENT to something like
// "web:blrfounders-problem-finder:1.0 (by /u/your_account)".
const TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const API_BASE = "https://oauth.reddit.com";
const TIMEOUT_MS = 10_000;
const RESULTS_PER_SEARCH = 50;

export function isRedditConfigured(): boolean {
  return Boolean(process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET && process.env.REDDIT_USER_AGENT);
}

export class RedditError extends Error {}

let cached: { token: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;
  const basic = Buffer.from(`${process.env.REDDIT_CLIENT_ID}:${process.env.REDDIT_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded", "User-Agent": process.env.REDDIT_USER_AGENT! },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new RedditError(`Reddit sign-in failed (${res.status}).`);
  const body = z.object({ access_token: z.string(), expires_in: z.number() }).parse(await res.json());
  cached = { token: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
  return cached.token;
}

const Listing = z.object({
  data: z.object({
    children: z.array(z.object({
      data: z.object({
        id: z.string(),
        title: z.string(),
        selftext: z.string().optional().default(""),
        subreddit: z.string(),
        permalink: z.string(),
        score: z.number(),
        num_comments: z.number(),
        created_utc: z.number(),
        over_18: z.boolean().optional().default(false),
      }),
    })),
  }),
});

export async function searchReddit(query: string, subreddit: string): Promise<RedditPost[]> {
  const params = new URLSearchParams({ q: query, sort: "relevance", t: "year", limit: String(RESULTS_PER_SEARCH), type: "link", raw_json: "1" });
  if (subreddit) params.set("restrict_sr", "1");
  const path = subreddit ? `/r/${encodeURIComponent(subreddit)}/search` : "/search";
  const res = await fetch(`${API_BASE}${path}?${params}`, {
    headers: { Authorization: `Bearer ${await getToken()}`, "User-Agent": process.env.REDDIT_USER_AGENT! },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (res.status === 404 || res.status === 403) throw new RedditError("That subreddit doesn't exist or is private.");
  if (res.status === 429) throw new RedditError("Reddit is rate-limiting searches. Try again in a minute.");
  if (!res.ok) throw new RedditError(`Reddit search failed (${res.status}).`);
  const listing = Listing.parse(await res.json());
  return listing.data.children
    .map((c) => c.data)
    .filter((d) => !d.over_18)
    .map((d) => ({ id: d.id, title: d.title, text: d.selftext.slice(0, 2000), subreddit: d.subreddit, permalink: d.permalink, score: d.score, comments: d.num_comments, createdUtc: d.created_utc }));
}
