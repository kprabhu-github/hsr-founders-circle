// Scores Reddit posts for signs of a real, unsolved problem. Pure and deterministic.

export interface RedditPost {
  id: string;
  title: string;
  text: string; // selftext, may be empty
  subreddit: string;
  permalink: string; // path starting with /r/
  score: number;
  comments: number;
  createdUtc: number; // seconds
}

export interface PainSignal { label: string; pattern: RegExp; weight: number }

// Phrases people use when something hurts or nothing solves it. Weights favour
// willingness to pay and failed alternatives over general complaining.
export const PAIN_SIGNALS: PainSignal[] = [
  { label: "Would pay", pattern: /\b(i'?d|i would|happy to|willing to) pay\b|\bshut up and take my money\b/i, weight: 5 },
  { label: "Looking for a tool", pattern: /\b(is there|looking for|recommend|know of) (an? )?(app|tool|software|service|platform|way)\b/i, weight: 4 },
  { label: "Tried alternatives", pattern: /\b(tried|switched from|gave up on|nothing works|none of them)\b/i, weight: 3 },
  { label: "Wishes it existed", pattern: /\b(i wish|wish there was|why is there no|someone should (build|make))\b/i, weight: 4 },
  { label: "Frustrated", pattern: /\b(frustrat\w*|annoy\w*|hate|sick of|tired of|nightmare|pain in the)\b/i, weight: 2 },
  { label: "Struggling", pattern: /\b(struggl\w*|can'?t figure|stuck|overwhelm\w*|waste (so much|hours|time))\b/i, weight: 2 },
  { label: "Manual workaround", pattern: /\b(spreadsheet|excel|manually|by hand|copy[- ]?paste)\b/i, weight: 2 },
  { label: "Asking how others cope", pattern: /\bhow (do|does) (you|everyone|anyone) (deal|handle|manage|cope)\b/i, weight: 3 },
];

export interface ScoredPost extends RedditPost { painScore: number; signals: string[] }

const ENGAGEMENT_CAP = 3;

export function scorePost(post: RedditPost): ScoredPost {
  const body = `${post.title}\n${post.text}`;
  const matched = PAIN_SIGNALS.filter((s) => s.pattern.test(body));
  const signalPoints = matched.reduce((sum, s) => sum + s.weight, 0);
  // Engagement shows others share the problem; log-scaled and capped so viral posts don't dominate.
  const engagement = Math.min(ENGAGEMENT_CAP, Math.log10(1 + Math.max(0, post.score) + 2 * Math.max(0, post.comments)));
  return { ...post, painScore: matched.length === 0 ? 0 : Math.round((signalPoints + engagement) * 10) / 10, signals: matched.map((s) => s.label) };
}

/** Keeps posts with at least one pain signal, strongest first, one per thread. */
export function rankPainPoints(posts: RedditPost[], limit = 12): ScoredPost[] {
  const seen = new Set<string>();
  return posts
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .map(scorePost)
    .filter((p) => p.painScore > 0)
    .sort((a, b) => b.painScore - a.painScore || b.comments - a.comments)
    .slice(0, limit);
}

/** Counts how often each signal appears across the ranked posts. */
export function summariseSignals(posts: ScoredPost[]): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const s of p.signals) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}

export const SEARCH_LIMITS = { query: { min: 3, max: 80 }, subreddit: 40 } as const;

export function validateRedditInput(raw: Record<string, unknown>): { ok: true; query: string; subreddit: string } | { ok: false; message: string } {
  const query = typeof raw.query === "string" ? raw.query.replace(/\s+/g, " ").trim().slice(0, SEARCH_LIMITS.query.max) : "";
  if (query.length < SEARCH_LIMITS.query.min) return { ok: false, message: "Enter a niche or problem to search for, at least three characters." };
  const sub = typeof raw.subreddit === "string" ? raw.subreddit.trim().replace(/^\/?r\//i, "") : "";
  if (sub && !/^[A-Za-z0-9_]{2,21}$/.test(sub)) return { ok: false, message: "Subreddit names use letters, numbers and underscores only, e.g. smallbusiness." };
  return { ok: true, query, subreddit: sub.slice(0, SEARCH_LIMITS.subreddit) };
}
