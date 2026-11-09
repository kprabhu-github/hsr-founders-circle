// Round dilution: who owns what after a priced round, including an option-pool top-up and
// SAFEs / iSAFEs / convertible notes that convert in the same round. An estimate: the exact
// conversion depends on the wording of each instrument.
import { allNonNegative, isPercent, roundTo, type Invalid } from "./shared.ts";

export interface DilutionInput {
  preMoney: number; // ₹ agreed pre-money valuation
  raiseAmount: number; // ₹ new money in this round
  foundersPct: number; // founders' combined share of the fully diluted cap table today
  poolPct: number; // existing ESOP pool (granted + ungranted) today
  targetPoolPct: number; // pool size investors want after the round (0 = no top-up)
  convertibleAmount: number; // ₹ in SAFEs / iSAFEs / notes converting now (0 = none)
  valuationCap: number; // ₹ cap on those (0 = no cap)
  discountPct: number; // discount to the round price (0 = none)
  sharesToday: number; // fully diluted shares today (0 = unknown; per-share figures are skipped)
}

export interface Holding {
  key: "founders" | "pool" | "others" | "convertible" | "investors";
  before: number; // % before the round
  after: number; // % after the round
}

export interface Dilution {
  kind: "ok";
  postMoney: number;
  holdings: Holding[];
  foundersDilutionPts: number; // percentage points the founders give up
  effectivePreMoney: number; // what today's holders' shares are actually valued at
  poolTopUpPct: number; // new pool shares as % of post-money
  convertedAt: "cap" | "discount" | "round" | null;
  perShare: { roundPrice: number; newInvestorShares: number; totalSharesAfter: number } | null;
}

export type DilutionResult = Invalid | Dilution;

const ITERATIONS = 500;
const TOLERANCE = 1e-9;

function validate(i: DilutionInput): Invalid | null {
  if (!allNonNegative(i.preMoney, i.raiseAmount, i.convertibleAmount, i.valuationCap, i.sharesToday) || i.preMoney === 0 || i.raiseAmount === 0) {
    return { kind: "invalid", message: "Enter a pre-money valuation and a raise above zero." };
  }
  if (![i.foundersPct, i.poolPct, i.targetPoolPct, i.discountPct].every(isPercent)) return { kind: "invalid", message: "Percentages must be between 0 and 100." };
  if (i.foundersPct + i.poolPct > 100) return { kind: "invalid", message: "Founders and the pool can't own more than 100% together." };
  if (i.discountPct >= 100) return { kind: "invalid", message: "The discount must be below 100%." };
  if (i.targetPoolPct >= (i.preMoney / (i.preMoney + i.raiseAmount)) * 100) return { kind: "invalid", message: "That pool target is larger than everything left after the new investors." };
  if (i.convertibleAmount >= i.preMoney * (1 - i.discountPct / 100)) return { kind: "invalid", message: "The convertible amount is too large for this pre-money valuation. Check the figures." };
  return null;
}

/**
 * Pre-money method: the pool top-up and the converting shares are both counted inside the
 * pre-money, so new investors get exactly raise ÷ post-money and existing holders absorb the
 * rest. Pool top-up and conversion depend on each other, so we solve by iteration.
 */
export function calculateDilution(input: DilutionInput): DilutionResult {
  const invalid = validate(input);
  if (invalid) return invalid;

  const base = input.sharesToday > 0 ? input.sharesToday : 1_000_000; // any unit works for percentages
  const existingPool = (input.poolPct / 100) * base;
  const postMoney = input.preMoney + input.raiseAmount;
  let topUp = 0;
  let converted = 0;
  let convertedAt: Dilution["convertedAt"] = null;
  let settled = false;

  for (let n = 0; n < ITERATIONS && !settled; n++) {
    const preShares = base + topUp + converted;
    const price = input.preMoney / preShares;
    const totalAfter = preShares * (postMoney / input.preMoney);
    const nextTopUp = Math.max(0, (input.targetPoolPct / 100) * totalAfter - existingPool);
    let nextConverted = 0;
    if (input.convertibleAmount > 0) {
      const capPrice = input.valuationCap > 0 ? input.valuationCap / (base + nextTopUp) : Number.POSITIVE_INFINITY;
      const discountPrice = price * (1 - input.discountPct / 100);
      const best = Math.min(capPrice, discountPrice);
      convertedAt = capPrice < discountPrice ? "cap" : input.discountPct > 0 ? "discount" : "round";
      nextConverted = input.convertibleAmount / best;
    }
    settled = Math.abs(nextTopUp - topUp) < TOLERANCE * base && Math.abs(nextConverted - converted) < TOLERANCE * base;
    topUp = nextTopUp;
    converted = nextConverted;
  }
  if (!settled) return { kind: "invalid", message: "These terms don't settle into a cap table. Check the cap, discount and pool target." };

  const preShares = base + topUp + converted;
  const price = input.preMoney / preShares;
  const investorShares = input.raiseAmount / price;
  const total = preShares + investorShares;
  const pct = (shares: number) => roundTo((shares / total) * 100, 2);
  const othersBefore = 100 - input.foundersPct - input.poolPct;

  const holdings: Holding[] = [
    { key: "founders", before: input.foundersPct, after: pct((input.foundersPct / 100) * base) },
    { key: "pool", before: input.poolPct, after: pct(existingPool + topUp) },
    { key: "others", before: roundTo(othersBefore, 2), after: pct((othersBefore / 100) * base) },
    { key: "convertible", before: 0, after: pct(converted) },
    { key: "investors", before: 0, after: pct(investorShares) },
  ];

  return {
    kind: "ok",
    postMoney,
    holdings,
    foundersDilutionPts: roundTo(input.foundersPct - holdings[0].after, 2),
    effectivePreMoney: Math.round(price * base),
    poolTopUpPct: pct(topUp),
    convertedAt: input.convertibleAmount > 0 ? convertedAt : null,
    perShare: input.sharesToday > 0 ? { roundPrice: roundTo(price, 2), newInvestorShares: Math.round(investorShares), totalSharesAfter: Math.round(total) } : null,
  };
}
