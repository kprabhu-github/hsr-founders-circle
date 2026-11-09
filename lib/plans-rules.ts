// Pure plan rules, shared by the server and tests.

export interface PlanRow { starts_at: Date; ends_at: Date | null; revoked_at: Date | null }

/** Active when it has started, hasn't ended and wasn't revoked. */
export function isPlanActive(p: PlanRow, now: Date): boolean {
  if (p.revoked_at) return false;
  if (new Date(p.starts_at).getTime() > now.getTime()) return false;
  return p.ends_at === null || new Date(p.ends_at).getTime() > now.getTime();
}
