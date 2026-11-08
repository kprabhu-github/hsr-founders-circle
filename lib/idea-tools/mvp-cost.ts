// Rough MVP effort and cost: platform base + features, with an uncertainty range.
// Effort figures are planning assumptions, not quotes. The UI shows every line and the
// founder supplies their own weekly team cost.
import { allNonNegative, roundTo, type Invalid } from "./shared.ts";

export type Platform = "web" | "mobile_one" | "mobile_both" | "web_mobile";
export type Feature =
  | "accounts" | "payments" | "admin" | "notifications" | "chat" | "maps"
  | "ai" | "integrations" | "marketplace" | "offline";
export type DesignLevel = "kit" | "custom";

export const PLATFORMS: Record<Platform, { label: string; weeks: number }> = {
  web: { label: "Web app", weeks: 5 },
  mobile_one: { label: "Mobile app, one platform", weeks: 7 },
  mobile_both: { label: "Mobile app, iOS and Android", weeks: 9 },
  web_mobile: { label: "Web and mobile", weeks: 11 },
};

export const FEATURES: Record<Feature, { label: string; weeks: number }> = {
  accounts: { label: "Sign-up and user accounts", weeks: 1 },
  payments: { label: "Payments or subscriptions", weeks: 1.5 },
  admin: { label: "Admin dashboard", weeks: 1.5 },
  notifications: { label: "Email, SMS or push notifications", weeks: 0.5 },
  chat: { label: "In-app chat or messaging", weeks: 2 },
  maps: { label: "Maps or location", weeks: 1 },
  ai: { label: "AI features (LLM, recommendations)", weeks: 2.5 },
  integrations: { label: "Third-party integrations", weeks: 1.5 },
  marketplace: { label: "Two-sided marketplace (buyers and sellers)", weeks: 3 },
  offline: { label: "Works offline", weeks: 2 },
};

export const CUSTOM_DESIGN_FACTOR = 1.25; // custom design adds about a quarter
export const RANGE_LOW = 0.85;
export const RANGE_HIGH = 1.4; // software estimates tend to run over, so the range is skewed upward
export const CONTINGENCY_PCT = 20;

export interface MvpCostInput {
  platform: Platform;
  features: Feature[];
  design: DesignLevel;
  weeklyTeamCost: number; // ₹ the whole build team costs per week
}

export type MvpCostResult =
  | Invalid
  | {
      kind: "ok";
      lines: { label: string; weeks: number }[];
      baseWeeks: number;
      weeksLow: number;
      weeksHigh: number;
      costLow: number;
      costHigh: number;
      contingency: number; // added on the high estimate
    };

export function estimateMvpCost(input: MvpCostInput): MvpCostResult {
  if (!PLATFORMS[input.platform]) return { kind: "invalid", message: "Choose what you're building." };
  if (!allNonNegative(input.weeklyTeamCost) || input.weeklyTeamCost === 0) {
    return { kind: "invalid", message: "Enter your weekly team cost to see a cost range." };
  }
  const unique = [...new Set(input.features)].filter((f) => FEATURES[f]);
  const lines = [
    { label: PLATFORMS[input.platform].label, weeks: PLATFORMS[input.platform].weeks },
    ...unique.map((f) => ({ label: FEATURES[f].label, weeks: FEATURES[f].weeks })),
  ];
  const raw = lines.reduce((sum, l) => sum + l.weeks, 0);
  const designed = input.design === "custom" ? raw * CUSTOM_DESIGN_FACTOR : raw;
  const designLines = input.design === "custom" ? [...lines, { label: "Custom design", weeks: roundTo(designed - raw, 1) }] : lines;
  const weeksLow = Math.ceil(designed * RANGE_LOW);
  const weeksHigh = Math.ceil(designed * RANGE_HIGH);
  const costHighBase = weeksHigh * input.weeklyTeamCost;
  const contingency = Math.round(costHighBase * (CONTINGENCY_PCT / 100));
  return {
    kind: "ok",
    lines: designLines,
    baseWeeks: roundTo(designed, 1),
    weeksLow,
    weeksHigh,
    costLow: weeksLow * input.weeklyTeamCost,
    costHigh: costHighBase + contingency,
    contingency,
  };
}
