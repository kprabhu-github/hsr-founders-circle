// Turns what the founder typed into the runway model and dilution calculator into the short
// list of figures the AI tools are allowed to quote. Pure: no storage, no network.
import { buildRaiseModel, MODEL_MONTHS } from "../raise-model.ts";
import { calculateDilution } from "../dilution.ts";
import type { FieldValues } from "../raise-workspace.ts";
import type { RaiseNumbers } from "./schemas.ts";

const MODEL_DEFAULTS: FieldValues = { raiseMonth: "4", monthlyRevenue: "0", growthYear1Pct: "8", growthLaterPct: "4", grossMarginPct: "70", costGrowthPct: "2" };
const DILUTION_DEFAULTS: FieldValues = { foundersPct: "100", poolPct: "0", targetPoolPct: "10", convertibleAmount: "0", discountPct: "0" };

function reader(values: FieldValues, defaults: FieldValues) {
  return (key: string): number => {
    const raw = (values[key] ?? defaults[key] ?? "").trim();
    return raw === "" ? Number.NaN : Number(raw);
  };
}
const orZero = (n: number) => (Number.isFinite(n) ? n : 0);

export function raiseNumbersFrom(model: FieldValues, dilution: FieldValues): RaiseNumbers {
  const out: RaiseNumbers = {};
  const m = reader(model, MODEL_DEFAULTS);
  if (Number.isFinite(m("cashToday")) && Number.isFinite(m("monthlyCosts"))) {
    const r = buildRaiseModel({
      cashToday: m("cashToday"), raiseAmount: orZero(m("raiseAmount")), raiseMonth: m("raiseMonth"), monthlyRevenue: orZero(m("monthlyRevenue")),
      growthYear1Pct: orZero(m("growthYear1Pct")), growthLaterPct: orZero(m("growthLaterPct")), grossMarginPct: orZero(m("grossMarginPct")),
      monthlyCosts: m("monthlyCosts"), costGrowthPct: orZero(m("costGrowthPct")),
    });
    if (r.kind === "ok") {
      Object.assign(out, {
        cashToday: m("cashToday"), monthlyCosts: m("monthlyCosts"), monthlyRevenue: orZero(m("monthlyRevenue")),
        runwayMonths: r.runOutMonth === null ? MODEL_MONTHS : r.runOutMonth - 1,
        revenueYear1: r.revenueByYear[0], revenueYear3: r.revenueByYear[2],
        ...(orZero(m("raiseAmount")) > 0 ? { raiseAmount: m("raiseAmount") } : {}),
        ...(r.breakEvenMonth !== null ? { breakEvenMonth: r.breakEvenMonth } : {}),
        ...(r.peakBurn ? { peakBurn: r.peakBurn.amount } : {}),
      });
    }
  }

  const d = reader({ raiseAmount: model.raiseAmount ?? "", ...dilution }, DILUTION_DEFAULTS);
  if (Number.isFinite(d("preMoney")) && Number.isFinite(d("raiseAmount"))) {
    const r = calculateDilution({
      preMoney: d("preMoney"), raiseAmount: d("raiseAmount"), foundersPct: orZero(d("foundersPct")), poolPct: orZero(d("poolPct")),
      targetPoolPct: orZero(d("targetPoolPct")), convertibleAmount: orZero(d("convertibleAmount")), valuationCap: orZero(d("valuationCap")),
      discountPct: orZero(d("discountPct")), sharesToday: orZero(d("sharesToday")),
    });
    if (r.kind === "ok") Object.assign(out, { preMoney: d("preMoney"), postMoney: r.postMoney, foundersAfterPct: r.holdings[0].after, raiseAmount: d("raiseAmount") });
  }
  return out;
}
