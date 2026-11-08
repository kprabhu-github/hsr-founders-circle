// Fixed-window limiter held in memory. Fine for one Node server; move to the database or
// Redis before running several instances, since each would keep its own count.

export interface LimitRule { max: number; windowMs: number }

export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();
  private readonly now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  /** Records one use of `key` if allowed. Returns how long to wait when it isn't. */
  take(key: string, rule: LimitRule): { ok: true; remaining: number } | { ok: false; retryAfterMs: number } {
    const t = this.now();
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= t) {
      this.hits.set(key, { count: 1, resetAt: t + rule.windowMs });
      return { ok: true, remaining: rule.max - 1 };
    }
    if (entry.count >= rule.max) return { ok: false, retryAfterMs: entry.resetAt - t };
    entry.count += 1;
    return { ok: true, remaining: rule.max - entry.count };
  }

  /** Gives back a use, e.g. when the upstream call failed through no fault of the member. */
  refund(key: string): void {
    const entry = this.hits.get(key);
    if (entry && entry.count > 0) entry.count -= 1;
  }
}

export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

export function readLimit(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}
