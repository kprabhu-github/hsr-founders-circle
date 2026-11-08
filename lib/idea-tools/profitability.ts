// Unit economics for a subscription or repeat-purchase business, per customer per month.
import { allNonNegative, isPercent, roundTo, type Invalid } from "./shared.ts";

export interface ProfitabilityInput {
  pricePerMonth: number; // ₹ revenue per customer per month
  variableCostPerMonth: number; // ₹ cost to serve one customer per month (hosting, support, payment fees)
  fixedMonthlyCosts: number; // ₹ salaries, rent, tools
  acquisitionCost: number; // ₹ to win one customer (CAC)
  monthlyChurnPct: number; // % of customers who leave each month; 0 if unknown
}

export type LtvHealth = "losing" | "thin" | "healthy";

export type ProfitabilityResult =
  | Invalid
  | { kind: "negative_margin"; marginPerCustomer: number }
  | {
      kind: "ok";
      marginPerCustomer: number;
      marginPct: number;
      breakEvenCustomers: number;
      paybackMonths: number | null;
      lifetimeMonths: number | null;
      lifetimeValue: number | null;
      ltvToCac: number | null;
      health: LtvHealth | null;
    };

export const HEALTHY_LTV_TO_CAC = 3;

export function calculateProfitability(input: ProfitabilityInput): ProfitabilityResult {
  const { pricePerMonth, variableCostPerMonth, fixedMonthlyCosts, acquisitionCost, monthlyChurnPct } = input;
  if (!allNonNegative(pricePerMonth, variableCostPerMonth, fixedMonthlyCosts, acquisitionCost) || pricePerMonth === 0) {
    return { kind: "invalid", message: "Enter a price above zero, and costs of zero or more." };
  }
  if (!isPercent(monthlyChurnPct)) return { kind: "invalid", message: "Monthly churn must be between 0 and 100%." };

  const marginPerCustomer = pricePerMonth - variableCostPerMonth;
  if (marginPerCustomer <= 0) return { kind: "negative_margin", marginPerCustomer };

  const lifetimeMonths = monthlyChurnPct > 0 ? 100 / monthlyChurnPct : null;
  const lifetimeValue = lifetimeMonths === null ? null : marginPerCustomer * lifetimeMonths;
  const ltvToCac = lifetimeValue === null || acquisitionCost === 0 ? null : roundTo(lifetimeValue / acquisitionCost, 1);
  const health: LtvHealth | null = ltvToCac === null ? null : ltvToCac < 1 ? "losing" : ltvToCac < HEALTHY_LTV_TO_CAC ? "thin" : "healthy";

  return {
    kind: "ok",
    marginPerCustomer,
    marginPct: roundTo((marginPerCustomer / pricePerMonth) * 100, 1),
    breakEvenCustomers: Math.ceil(fixedMonthlyCosts / marginPerCustomer),
    paybackMonths: acquisitionCost === 0 ? null : roundTo(acquisitionCost / marginPerCustomer, 1),
    lifetimeMonths: lifetimeMonths === null ? null : roundTo(lifetimeMonths, 1),
    lifetimeValue,
    ltvToCac,
    health,
  };
}
