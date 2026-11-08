// Month-by-month revenue projection under three scenarios.
import { allNonNegative, isPercent, type Invalid } from "./shared.ts";

export interface RevenueInput {
  startingCustomers: number;
  newCustomersPerMonth: number; // in month 1
  acquisitionGrowthPct: number; // how much monthly new-customer count grows each month
  monthlyChurnPct: number;
  pricePerMonth: number; // ₹ per customer
  months: number; // 12, 24 or 36
}

export type ScenarioKey = "cautious" | "expected" | "strong";

export interface Scenario {
  key: ScenarioKey;
  endCustomers: number;
  endMonthlyRevenue: number;
  annualRunRate: number;
  totalRevenue: number;
  monthly: number[]; // revenue for each month
}

export type RevenueResult = Invalid | { kind: "ok"; scenarios: Scenario[] };

// How each scenario bends the founder's own assumptions.
export const SCENARIO_ADJUSTMENTS: Record<ScenarioKey, { newCustomers: number; growth: number; churn: number }> = {
  cautious: { newCustomers: 0.7, growth: 0.5, churn: 1.5 },
  expected: { newCustomers: 1, growth: 1, churn: 1 },
  strong: { newCustomers: 1.3, growth: 1.5, churn: 0.7 },
};

export const MAX_MONTHS = 60;

function project(input: RevenueInput, key: ScenarioKey): Scenario {
  const adj = SCENARIO_ADJUSTMENTS[key];
  const churn = Math.min(1, (input.monthlyChurnPct / 100) * adj.churn);
  const growth = (input.acquisitionGrowthPct / 100) * adj.growth;
  let customers = input.startingCustomers;
  let newThisMonth = input.newCustomersPerMonth * adj.newCustomers;
  const monthly: number[] = [];
  for (let m = 0; m < input.months; m++) {
    customers = customers * (1 - churn) + newThisMonth;
    monthly.push(Math.round(customers * input.pricePerMonth));
    newThisMonth *= 1 + growth;
  }
  const endMonthlyRevenue = monthly[monthly.length - 1] ?? 0;
  return {
    key,
    endCustomers: Math.round(customers),
    endMonthlyRevenue,
    annualRunRate: endMonthlyRevenue * 12,
    totalRevenue: monthly.reduce((a, b) => a + b, 0),
    monthly,
  };
}

export function projectRevenue(input: RevenueInput): RevenueResult {
  const { startingCustomers, newCustomersPerMonth, acquisitionGrowthPct, monthlyChurnPct, pricePerMonth, months } = input;
  if (!allNonNegative(startingCustomers, newCustomersPerMonth, acquisitionGrowthPct, pricePerMonth) || pricePerMonth === 0) {
    return { kind: "invalid", message: "Enter a price above zero and customer numbers of zero or more." };
  }
  if (startingCustomers === 0 && newCustomersPerMonth === 0) return { kind: "invalid", message: "Add starting customers or new customers per month." };
  if (!isPercent(monthlyChurnPct) || acquisitionGrowthPct > 100) return { kind: "invalid", message: "Growth and churn must be between 0 and 100%." };
  if (!Number.isInteger(months) || months < 1 || months > MAX_MONTHS) return { kind: "invalid", message: `Choose between 1 and ${MAX_MONTHS} months.` };
  return { kind: "ok", scenarios: (Object.keys(SCENARIO_ADJUSTMENTS) as ScenarioKey[]).map((k) => project(input, k)) };
}
