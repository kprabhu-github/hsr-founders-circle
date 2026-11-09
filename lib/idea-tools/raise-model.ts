// A 36-month cash model for a raise: revenue, burn, runway, break-even and the cash low point,
// with and without the round. Simple on purpose: one revenue line, one cost line.
import { allNonNegative, isPercent, type Invalid } from "./shared.ts";

export const MODEL_MONTHS = 36;

export interface RaiseModelInput {
  cashToday: number; // ₹ in the bank now
  raiseAmount: number; // ₹ the round brings in (0 to see the no-raise case only)
  raiseMonth: number; // month the money lands, 1–36
  monthlyRevenue: number; // ₹ revenue this month
  growthYear1Pct: number; // monthly revenue growth in months 1–12
  growthLaterPct: number; // monthly revenue growth in months 13–36
  grossMarginPct: number; // share of revenue left after direct costs
  monthlyCosts: number; // ₹ operating costs this month: salaries, rent, tools, marketing
  costGrowthPct: number; // monthly growth in operating costs
}

export interface ModelMonth {
  month: number; // 1-based
  revenue: number;
  grossProfit: number;
  costs: number;
  netBurn: number; // positive = cash going out
  cash: number; // end of month, including the raise once it lands
}

export interface RaiseModel {
  kind: "ok";
  months: ModelMonth[];
  revenueByYear: [number, number, number];
  peakBurn: { amount: number; month: number } | null; // null when the company never burns cash
  lowPoint: { cash: number; month: number };
  breakEvenMonth: number | null; // first month from which every later month is cash-positive
  runOutMonth: number | null; // first month cash goes below zero, with the raise
  runOutMonthWithoutRaise: number | null;
  endingCash: number;
}

export type RaiseModelResult = Invalid | RaiseModel;

const MAX_GROWTH_PCT = 50;

function growthFor(month: number, input: RaiseModelInput): number {
  return (month <= 12 ? input.growthYear1Pct : input.growthLaterPct) / 100;
}

/** Month-by-month numbers. `withRaise` false gives the "what if the round never closes" line. */
function simulate(input: RaiseModelInput, withRaise: boolean): ModelMonth[] {
  const months: ModelMonth[] = [];
  let revenue = input.monthlyRevenue;
  let costs = input.monthlyCosts;
  let cash = input.cashToday;
  for (let month = 1; month <= MODEL_MONTHS; month++) {
    if (month > 1) {
      revenue *= 1 + growthFor(month, input);
      costs *= 1 + input.costGrowthPct / 100;
    }
    const grossProfit = revenue * (input.grossMarginPct / 100);
    const netBurn = costs - grossProfit;
    cash = cash - netBurn + (withRaise && month === input.raiseMonth ? input.raiseAmount : 0);
    months.push({ month, revenue: Math.round(revenue), grossProfit: Math.round(grossProfit), costs: Math.round(costs), netBurn: Math.round(netBurn), cash: Math.round(cash) });
  }
  return months;
}

const firstNegative = (months: ModelMonth[]): number | null => months.find((m) => m.cash < 0)?.month ?? null;

function breakEven(months: ModelMonth[]): number | null {
  // Walk back from the end: break-even is where the last run of cash-positive months starts.
  let start: number | null = null;
  for (let i = months.length - 1; i >= 0 && months[i].netBurn <= 0; i--) start = months[i].month;
  return start;
}

function validate(input: RaiseModelInput): Invalid | null {
  const { cashToday, raiseAmount, raiseMonth, monthlyRevenue, growthYear1Pct, growthLaterPct, grossMarginPct, monthlyCosts, costGrowthPct } = input;
  if (!allNonNegative(cashToday, raiseAmount, monthlyRevenue, monthlyCosts)) return { kind: "invalid", message: "Cash, raise, revenue and costs must be zero or more." };
  if (monthlyCosts === 0 && monthlyRevenue === 0) return { kind: "invalid", message: "Add your monthly costs, your revenue, or both." };
  if (!isPercent(grossMarginPct)) return { kind: "invalid", message: "Gross margin must be between 0 and 100%." };
  if (![growthYear1Pct, growthLaterPct, costGrowthPct].every((g) => Number.isFinite(g) && g >= 0 && g <= MAX_GROWTH_PCT)) {
    return { kind: "invalid", message: `Monthly growth must be between 0 and ${MAX_GROWTH_PCT}%.` };
  }
  if (!Number.isInteger(raiseMonth) || raiseMonth < 1 || raiseMonth > MODEL_MONTHS) return { kind: "invalid", message: `The raise must land in a month from 1 to ${MODEL_MONTHS}.` };
  return null;
}

export function buildRaiseModel(input: RaiseModelInput): RaiseModelResult {
  const invalid = validate(input);
  if (invalid) return invalid;

  const months = simulate(input, true);
  const withoutRaise = simulate(input, false);
  const yearTotal = (y: number) => months.slice(y * 12, y * 12 + 12).reduce((sum, m) => sum + m.revenue, 0);
  const burning = months.filter((m) => m.netBurn > 0);
  const peak = burning.reduce<ModelMonth | null>((top, m) => (!top || m.netBurn > top.netBurn ? m : top), null);
  const low = months.reduce((lowest, m) => (m.cash < lowest.cash ? m : lowest), months[0]);

  return {
    kind: "ok",
    months,
    revenueByYear: [yearTotal(0), yearTotal(1), yearTotal(2)],
    peakBurn: peak ? { amount: peak.netBurn, month: peak.month } : null,
    lowPoint: { cash: low.cash, month: low.month },
    breakEvenMonth: breakEven(months),
    runOutMonth: firstNegative(months),
    runOutMonthWithoutRaise: firstNegative(withoutRaise),
    endingCash: months[months.length - 1].cash,
  };
}
