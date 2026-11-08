// Bottom-up market sizing: customers × yearly value, narrowed to who you can reach and win.
import { allNonNegative, isPercent, type Invalid } from "./shared.ts";

export interface MarketSizeInput {
  totalCustomers: number; // everyone who has this problem
  annualValuePerCustomer: number; // ₹ a customer would pay you in a year
  reachablePct: number; // share you can realistically sell to (geography, segment, channel)
  winnablePct: number; // share of the reachable market you could win in about 3 years
}

export type MarketSizeResult =
  | Invalid
  | { kind: "ok"; total: number; serviceable: number; obtainable: number; obtainableCustomers: number; warnings: string[] };

export const AMBITIOUS_SHARE_PCT = 10;

export function calculateMarketSize(input: MarketSizeInput): MarketSizeResult {
  const { totalCustomers, annualValuePerCustomer, reachablePct, winnablePct } = input;
  if (!allNonNegative(totalCustomers, annualValuePerCustomer) || totalCustomers === 0 || annualValuePerCustomer === 0) {
    return { kind: "invalid", message: "Enter a number of customers and a yearly value above zero." };
  }
  if (!isPercent(reachablePct) || !isPercent(winnablePct)) {
    return { kind: "invalid", message: "Percentages must be between 0 and 100." };
  }
  const total = totalCustomers * annualValuePerCustomer;
  const serviceable = total * (reachablePct / 100);
  const obtainable = serviceable * (winnablePct / 100);
  const warnings: string[] = [];
  if (winnablePct > AMBITIOUS_SHARE_PCT) warnings.push(`Winning more than ${AMBITIOUS_SHARE_PCT}% of your reachable market in three years is rare. Check the number against how many customers you can actually sign each month.`);
  if (reachablePct === 100) warnings.push("You've assumed you can reach every customer. Most early startups reach one city, segment or channel first.");
  return { kind: "ok", total, serviceable, obtainable, obtainableCustomers: Math.round(totalCustomers * (reachablePct / 100) * (winnablePct / 100)), warnings };
}
