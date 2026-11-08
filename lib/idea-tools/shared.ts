// Shared helpers for the idea-stage calculators. Pure functions only: no network, no storage.

export type Invalid = { kind: "invalid"; message: string };

/** True when every value is a finite number of at least zero. */
export function allNonNegative(...values: number[]): boolean {
  return values.every((v) => Number.isFinite(v) && v >= 0);
}

export function isPercent(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

export function roundTo(value: number, decimals = 1): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function addWeeks(date: Date, weeks: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + weeks * 7);
  return d;
}
