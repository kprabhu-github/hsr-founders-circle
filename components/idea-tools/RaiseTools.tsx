"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { ToolPanel } from "@/components/FounderTools";
import { buildRaiseModel, MODEL_MONTHS, type RaiseModel } from "@/lib/idea-tools/raise-model";
import { calculateDilution, type Dilution, type Holding } from "@/lib/idea-tools/dilution";
import { NumberField, inrShort, num, toNumber } from "./fields";
import { BarList, Callout, ResultBlock, ResultCard, ResultError, ResultPlaceholder, StatGrid, type Tone } from "./result";
import { useWorkspaceFields } from "./raise-store";
import RaiseWorkspaceBar from "./RaiseWorkspaceBar";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";

const EYEBROW = "PREPARE THE RAISE";
const SAVED_NOTE = "Saved in this browser only.";
const SEED_RUNWAY_MONTHS = 18; // most seed rounds are sized to last 18–24 months

/** "= ₹8 crore" under a rupee field, so long numbers are easy to check. */
function amountHint(value: string, fallback?: string): string | undefined {
  const n = toNumber(value);
  return Number.isFinite(n) && n >= 1000 ? `= ${inrShort(n)}` : fallback;
}

const optional = (value: string) => toNumber(value === "" ? "0" : value);

// ------------------------------------------------------------- raise model

const MODEL_DEFAULTS = { raiseMonth: "4", monthlyRevenue: "0", growthYear1Pct: "8", growthLaterPct: "4", grossMarginPct: "70", costGrowthPct: "2" } as const;

export function RaiseModelTool({ meta }: { meta: IdeaToolMeta }) {
  const { get, field } = useWorkspaceFields("model", MODEL_DEFAULTS);
  const filled = get("cashToday") !== "" && get("monthlyCosts") !== "";
  const r = filled ? buildRaiseModel({
    cashToday: toNumber(get("cashToday")), raiseAmount: optional(get("raiseAmount")), raiseMonth: toNumber(get("raiseMonth")),
    monthlyRevenue: optional(get("monthlyRevenue")), growthYear1Pct: optional(get("growthYear1Pct")), growthLaterPct: optional(get("growthLaterPct")),
    grossMarginPct: optional(get("grossMarginPct")), monthlyCosts: toNumber(get("monthlyCosts")), costGrowthPct: optional(get("costGrowthPct")),
  }) : null;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow={EYEBROW} title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <RaiseWorkspaceBar />
        <div className="tool-field-row">
          <NumberField label="Cash in the bank today (₹)" hint={amountHint(get("cashToday"))} {...field("cashToday")} placeholder="e.g. 2500000" step="1" />
          <NumberField label="Monthly operating costs today (₹)" hint={amountHint(get("monthlyCosts"), "Salaries, rent, tools, marketing")} {...field("monthlyCosts")} placeholder="e.g. 400000" step="1" />
        </div>
        <div className="tool-field-row">
          <NumberField label="Amount you plan to raise (₹)" hint={amountHint(get("raiseAmount"), "Leave at 0 to see your runway without a round")} {...field("raiseAmount")} placeholder="e.g. 20000000" step="1" />
          <NumberField label="Month the money lands" hint={`1 to ${MODEL_MONTHS}. Rounds usually take 3–6 months to close.`} {...field("raiseMonth")} step="1" />
        </div>
        <div className="tool-field-row">
          <NumberField label="Revenue this month (₹)" hint={amountHint(get("monthlyRevenue"))} {...field("monthlyRevenue")} step="1" />
          <NumberField label="Gross margin" hint="Revenue left after direct costs" {...field("grossMarginPct")} suffix="%" />
        </div>
        <div className="tool-field-row">
          <NumberField label="Revenue growth per month, year 1" {...field("growthYear1Pct")} suffix="%" />
          <NumberField label="Revenue growth per month, years 2–3" {...field("growthLaterPct")} suffix="%" />
        </div>
        <NumberField label="Cost growth per month" hint="Hiring and spending as you grow" {...field("costGrowthPct")} suffix="%" />
      </div>
      {!r ? (
        <ResultPlaceholder label="Runway" hint="Add your cash today and monthly costs." tiles={["Peak monthly burn", "Cash low point", "Break-even", "Revenue in year 3"]} note={SAVED_NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : (
        <RaiseModelResult r={r} raiseMonth={toNumber(get("raiseMonth"))} hasRaise={optional(get("raiseAmount")) > 0} />
      )}
    </ToolPanel>
  );
}

function runwayHeadline(r: RaiseModel, raiseMonth: number, hasRaise: boolean): { value: string; status: string; tone: Tone } {
  if (r.runOutMonth === null) {
    return { value: `${MODEL_MONTHS}+ months`, status: r.breakEvenMonth ? `Cash-positive from month ${r.breakEvenMonth}` : `Still burning cash in month ${MODEL_MONTHS}`, tone: "good" };
  }
  const monthsAfterRaise = r.runOutMonth - raiseMonth;
  const short = hasRaise && monthsAfterRaise < SEED_RUNWAY_MONTHS;
  return { value: `${r.runOutMonth - 1} months`, status: `Cash runs out in month ${r.runOutMonth}`, tone: short || !hasRaise ? "bad" : "warn" };
}

function RaiseModelResult({ r, raiseMonth, hasRaise }: { r: RaiseModel; raiseMonth: number; hasRaise: boolean }) {
  const head = runwayHeadline(r, raiseMonth, hasRaise);
  const peakCash = Math.max(1, ...r.months.map((m) => Math.abs(m.cash)));
  const runsOutBeforeRaise = hasRaise && r.runOutMonthWithoutRaise !== null && r.runOutMonthWithoutRaise <= raiseMonth;
  const shortRound = hasRaise && r.runOutMonth !== null && r.runOutMonth - raiseMonth < SEED_RUNWAY_MONTHS;

  return (
    <ResultCard label={hasRaise ? "Runway with the raise" : "Runway"} value={head.value} status={head.status} tone={head.tone} note={`A model, not a forecast: it's only as good as your assumptions. ${SAVED_NOTE}`}>
      <div className="mini-chart" aria-hidden="true">
        <div className="mini-chart-bars">
          {r.months.map((m) => <span key={m.month} className={m.cash < 0 ? "is-negative" : undefined} style={{ height: `${Math.max(2, (Math.abs(m.cash) / peakCash) * 100)}%` }} />)}
        </div>
        <div className="mini-chart-axis"><span>Cash, month 1</span><span>Month {MODEL_MONTHS}</span></div>
      </div>
      <StatGrid items={[
        { label: "Peak monthly burn", value: r.peakBurn ? inrShort(r.peakBurn.amount) : "None", hint: r.peakBurn ? `In month ${r.peakBurn.month}` : "Cash-positive every month" },
        { label: "Cash low point", value: inrShort(r.lowPoint.cash), hint: `In month ${r.lowPoint.month}`, tone: r.lowPoint.cash < 0 ? "bad" : undefined },
        { label: "Break-even", value: r.breakEvenMonth ? `Month ${r.breakEvenMonth}` : "Not yet", hint: r.breakEvenMonth ? "Cash-positive from here on" : `Not within ${MODEL_MONTHS} months` },
        { label: "Revenue in year 3", value: inrShort(r.revenueByYear[2]), hint: `Year 1: ${inrShort(r.revenueByYear[0])}` },
      ]} />
      {runsOutBeforeRaise && (
        <Callout tone="bad"><AlertTriangle size={15} aria-hidden="true" />Without the round, cash runs out in month {r.runOutMonthWithoutRaise}, before the money is due in month {raiseMonth}. Start raising sooner, cut burn, or plan a bridge.</Callout>
      )}
      {shortRound && (
        <Callout><AlertTriangle size={15} aria-hidden="true" />This round lasts {num.format((r.runOutMonth ?? 0) - raiseMonth)} months after it lands. Most seed rounds are sized for {SEED_RUNWAY_MONTHS}–24 months, so you can reach the next milestone before raising again.</Callout>
      )}
      <details className="tool-details">
        <summary>Month-by-month numbers</summary>
        <div className="tool-table-wrap">
          <table className="tool-table">
            <caption className="visually-hidden">Revenue, costs, burn and cash for each month</caption>
            <thead><tr><th scope="col">Month</th><th scope="col">Revenue</th><th scope="col">Costs</th><th scope="col">Net burn</th><th scope="col">Cash</th></tr></thead>
            <tbody>
              {r.months.map((m) => (
                <tr key={m.month} className={m.month === raiseMonth && hasRaise ? "is-current" : undefined}>
                  <th scope="row">{m.month}{m.month === raiseMonth && hasRaise ? " · raise" : ""}</th>
                  <td>{inrShort(m.revenue)}</td><td>{inrShort(m.costs)}</td><td>{inrShort(m.netBurn)}</td><td>{inrShort(m.cash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      {hasRaise && <Link className="tool-next-link" href="/resources/tools/dilution">Next: what this round costs you in ownership<ArrowRight size={15} aria-hidden="true" /></Link>}
    </ResultCard>
  );
}

// ------------------------------------------------------------- dilution

const DILUTION_DEFAULTS = { foundersPct: "100", poolPct: "0", targetPoolPct: "10", convertibleAmount: "0", discountPct: "0" } as const;

const HOLDING_LABEL: Record<Holding["key"], string> = {
  founders: "Founders", pool: "ESOP pool", others: "Other existing holders", convertible: "SAFE / note holders", investors: "New investors",
};
const CONVERTED_COPY: Record<NonNullable<Dilution["convertedAt"]>, string> = {
  cap: "Converted at the valuation cap", discount: "Converted at the discount", round: "Converted at the round price",
};

export function DilutionTool({ meta }: { meta: IdeaToolMeta }) {
  const model = useWorkspaceFields("model", {});
  const { get, field } = useWorkspaceFields("dilution", { ...DILUTION_DEFAULTS, raiseAmount: model.get("raiseAmount") });
  const filled = get("preMoney") !== "" && get("raiseAmount") !== "";
  const r = filled ? calculateDilution({
    preMoney: toNumber(get("preMoney")), raiseAmount: toNumber(get("raiseAmount")),
    foundersPct: optional(get("foundersPct")), poolPct: optional(get("poolPct")), targetPoolPct: optional(get("targetPoolPct")),
    convertibleAmount: optional(get("convertibleAmount")), valuationCap: optional(get("valuationCap")), discountPct: optional(get("discountPct")),
    sharesToday: optional(get("sharesToday")),
  }) : null;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow={EYEBROW} title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <RaiseWorkspaceBar />
        <div className="tool-field-row">
          <NumberField label="Pre-money valuation (₹)" hint={amountHint(get("preMoney"))} {...field("preMoney")} placeholder="e.g. 80000000" step="1" />
          <NumberField label="Amount raised in this round (₹)" hint={amountHint(get("raiseAmount"))} {...field("raiseAmount")} placeholder="e.g. 20000000" step="1" />
        </div>
        <div className="tool-question-group">
          <h3>Your cap table today</h3>
          <div className="tool-field-row">
            <NumberField label="Founders' combined share" {...field("foundersPct")} suffix="%" />
            <NumberField label="ESOP pool today" hint="Granted and ungranted" {...field("poolPct")} suffix="%" />
          </div>
          <div className="tool-field-row">
            <NumberField label="Pool investors want after the round" hint="Often 10–15%. 0 if no top-up." {...field("targetPoolPct")} suffix="%" />
            <NumberField label="Fully diluted shares today" hint="Optional: adds the price per share" {...field("sharesToday")} step="1" />
          </div>
        </div>
        <div className="tool-question-group">
          <h3>SAFEs, iSAFEs or notes converting now</h3>
          <NumberField label="Amount converting (₹)" hint={amountHint(get("convertibleAmount"), "Leave at 0 if you have none")} {...field("convertibleAmount")} step="1" />
          <div className="tool-field-row">
            <NumberField label="Valuation cap (₹)" hint={amountHint(get("valuationCap"), "Leave blank if uncapped")} {...field("valuationCap")} step="1" />
            <NumberField label="Discount to the round price" {...field("discountPct")} suffix="%" />
          </div>
        </div>
      </div>
      {!r ? (
        <ResultPlaceholder label="Founders after the round" hint="Add the pre-money valuation and the amount raised." tiles={["Post-money", "Effective pre-money", "Pool top-up", "New investors"]} note={SAVED_NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : (
        <DilutionResult r={r} preMoney={toNumber(get("preMoney"))} />
      )}
    </ToolPanel>
  );
}

function DilutionResult({ r, preMoney }: { r: Dilution; preMoney: number }) {
  const founders = r.holdings[0];
  const investors = r.holdings[4];
  const shown = r.holdings.filter((h) => h.before > 0 || h.after > 0);
  const valuationGap = preMoney - r.effectivePreMoney;

  return (
    <ResultCard label="Founders after the round" value={`${num.format(founders.after)}%`} status={`Down ${num.format(r.foundersDilutionPts)} points from ${num.format(founders.before)}%`} tone={founders.after >= 50 ? "good" : "warn"} note={`An estimate using the pre-money method. The exact numbers depend on the wording of your term sheet and each SAFE, iSAFE or note, so have a lawyer check them. Not legal or tax advice. ${SAVED_NOTE}`}>
      <ResultBlock title="Ownership after the round">
        <BarList max={100} items={shown.map((h) => ({ label: HOLDING_LABEL[h.key], value: h.after, display: `${num.format(h.after)}%`, tone: h.key === "founders" ? undefined : "neutral" }))} />
      </ResultBlock>
      <StatGrid items={[
        { label: "Post-money valuation", value: inrShort(r.postMoney), hint: `New investors own ${num.format(investors.after)}%` },
        { label: "Effective pre-money", value: inrShort(r.effectivePreMoney), hint: "What today's shares are really valued at" },
        { label: "Pool top-up", value: `${num.format(r.poolTopUpPct)}%`, hint: "New options, paid for by existing holders" },
        r.perShare
          ? { label: "Price per share", value: `₹${num.format(r.perShare.roundPrice)}`, hint: `${num.format(r.perShare.newInvestorShares)} new shares to investors` }
          : { label: "Conversion", value: r.convertedAt ? CONVERTED_COPY[r.convertedAt] : "None", hint: "SAFEs, iSAFEs and notes" },
      ]} />
      <div className="tool-table-wrap">
        <table className="tool-table">
          <caption className="visually-hidden">Ownership before and after the round</caption>
          <thead><tr><th scope="col">Holder</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
          <tbody>{shown.map((h) => <tr key={h.key}><th scope="row">{HOLDING_LABEL[h.key]}</th><td>{num.format(h.before)}%</td><td>{num.format(h.after)}%</td></tr>)}</tbody>
        </table>
      </div>
      {valuationGap > preMoney * 0.05 && (
        <Callout><AlertTriangle size={15} aria-hidden="true" />The pool top-up and conversions take {inrShort(valuationGap)} off your headline valuation. Ask whether the pool can be sized to the hiring plan, or counted in the post-money.</Callout>
      )}
    </ResultCard>
  );
}
