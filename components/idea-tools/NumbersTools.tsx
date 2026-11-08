"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Choice, ToolPanel } from "@/components/FounderTools";
import { calculateMarketSize } from "@/lib/idea-tools/market-size";
import { HEALTHY_LTV_TO_CAC, calculateProfitability, type LtvHealth } from "@/lib/idea-tools/profitability";
import { projectRevenue, type ScenarioKey } from "@/lib/idea-tools/revenue";
import { NumberField, PRIVACY_NOTE, inr, inrShort, num, toNumber } from "./fields";
import { BarList, Callout, ResultBlock, ResultCard, ResultError, ResultPlaceholder, StatGrid, type Tone } from "./result";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";

// ------------------------------------------------------------- market size

export function MarketSizeTool({ meta }: { meta: IdeaToolMeta }) {
  const [customers, setCustomers] = useState("");
  const [value, setValue] = useState("");
  const [reach, setReach] = useState("20");
  const [win, setWin] = useState("5");
  const filled = customers !== "" && value !== "";
  const r = filled ? calculateMarketSize({ totalCustomers: toNumber(customers), annualValuePerCustomer: toNumber(value), reachablePct: toNumber(reach), winnablePct: toNumber(win) }) : null;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="DO THE NUMBERS" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <NumberField label="Customers who have this problem" hint="People or businesses, across India or your target region" value={customers} onChange={setCustomers} placeholder="e.g. 60000" step="1" />
        <NumberField label="What one customer would pay you in a year (₹)" value={value} onChange={setValue} placeholder="e.g. 24000" step="1" />
        <div className="tool-field-row">
          <NumberField label="Share you can reach" hint="Your city, segment or channel" value={reach} onChange={setReach} suffix="%" />
          <NumberField label="Share you could win in 3 years" hint="Of the reachable market" value={win} onChange={setWin} suffix="%" />
        </div>
      </div>
      {!r ? (
        <ResultPlaceholder label="Winnable in 3 years" hint="Add the number of customers and what each would pay." tiles={["Total market", "Reachable market", "Paying customers", "Share of total"]} note={PRIVACY_NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : (
        <ResultCard label="Winnable in 3 years" value={inrShort(r.obtainable)} unit="/ year" status={`About ${num.format(r.obtainableCustomers)} paying customers`} tone={r.warnings.length ? "warn" : "good"} note={`Built from your own assumptions. Write down where each number came from. ${PRIVACY_NOTE}`}>
          <ResultBlock title="From total to winnable">
            <BarList items={[
              { label: "Total market", value: r.total, display: inrShort(r.total), tone: "neutral" },
              { label: "Reachable market", value: r.serviceable, display: inrShort(r.serviceable), tone: "warn" },
              { label: "Winnable in 3 years", value: r.obtainable, display: inrShort(r.obtainable) },
            ]} />
          </ResultBlock>
          <StatGrid items={[
            { label: "Reachable share of total", value: `${num.format((r.serviceable / r.total) * 100)}%` },
            { label: "Winnable share of total", value: `${num.format((r.obtainable / r.total) * 100)}%` },
          ]} />
          {r.warnings.map((w) => <Callout key={w}><AlertTriangle size={15} aria-hidden="true" />{w}</Callout>)}
        </ResultCard>
      )}
    </ToolPanel>
  );
}

// ------------------------------------------------------------- unit economics

const HEALTH_COPY: Record<LtvHealth, { title: string; tone: Tone; body: string }> = {
  losing: { title: "Losing money on each customer", tone: "bad", body: "A customer earns you less over their lifetime than it costs to win them. Fix price, retention or acquisition cost before spending more on growth." },
  thin: { title: "Thin margins", tone: "warn", body: `Customers pay back their cost, but with little to spare. Many investors look for lifetime value of at least ${HEALTHY_LTV_TO_CAC}× acquisition cost.` },
  healthy: { title: "Healthy unit economics", tone: "good", body: "Each customer is worth several times what it costs to win them. Keep checking as you scale, since acquisition costs usually rise." },
};

export function UnitEconomicsTool({ meta }: { meta: IdeaToolMeta }) {
  const [price, setPrice] = useState("");
  const [variable, setVariable] = useState("");
  const [fixed, setFixed] = useState("");
  const [cac, setCac] = useState("");
  const [churn, setChurn] = useState("");
  const filled = price !== "" && fixed !== "";
  const r = filled ? calculateProfitability({ pricePerMonth: toNumber(price), variableCostPerMonth: toNumber(variable || "0"), fixedMonthlyCosts: toNumber(fixed), acquisitionCost: toNumber(cac || "0"), monthlyChurnPct: toNumber(churn || "0") }) : null;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="DO THE NUMBERS" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <div className="tool-field-row">
          <NumberField label="Price per customer per month (₹)" value={price} onChange={setPrice} placeholder="e.g. 1500" />
          <NumberField label="Cost to serve one customer per month (₹)" hint="Hosting, support, payment fees" value={variable} onChange={setVariable} placeholder="e.g. 300" />
        </div>
        <NumberField label="Fixed costs per month (₹)" hint="Salaries, rent, tools" value={fixed} onChange={setFixed} placeholder="e.g. 450000" />
        <div className="tool-field-row">
          <NumberField label="Cost to win one customer (₹)" hint="Marketing and sales spend ÷ new customers" value={cac} onChange={setCac} placeholder="e.g. 6000" />
          <NumberField label="Customers lost per month" hint="Leave blank if you don't know yet" value={churn} onChange={setChurn} suffix="%" placeholder="e.g. 4" />
        </div>
      </div>
      {!r ? (
        <ResultPlaceholder label="Break-even point" hint="Add your price and fixed costs." tiles={["Margin per customer", "Payback on acquisition", "Customer lifetime", "Lifetime value"]} note={PRIVACY_NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : r.kind === "negative_margin" ? (
        <ResultCard label="Margin per customer" value={`−${inr.format(Math.abs(r.marginPerCustomer))}`} unit="/ month" status="Losing money on every customer" tone="bad" note={PRIVACY_NOTE}>
          <p>Each customer costs more to serve than they pay, before any fixed costs. More customers would make this worse. Raise the price or cut the cost to serve first.</p>
        </ResultCard>
      ) : (
        <ResultCard
          label="Break-even point" value={num.format(r.breakEvenCustomers)} unit="paying customers"
          status={r.health ? HEALTH_COPY[r.health].title : "Add churn and acquisition cost for a health check"}
          tone={r.health ? HEALTH_COPY[r.health].tone : "neutral"}
          note={`Assumes a steady price, cost and churn. Use real numbers from your accounts once you have them. ${PRIVACY_NOTE}`}
        >
          <StatGrid items={[
            { label: "Margin per customer", value: inr.format(r.marginPerCustomer), hint: `${r.marginPct}% of price, per month` },
            { label: "Payback on acquisition", value: r.paybackMonths === null ? "—" : `${r.paybackMonths} mo`, hint: r.paybackMonths === null ? "Add acquisition cost" : "To earn back what you spent" },
            { label: "Customer lifetime", value: r.lifetimeMonths === null ? "—" : `${r.lifetimeMonths} mo`, hint: r.lifetimeMonths === null ? "Add monthly churn" : "Average, at this churn" },
            { label: "Lifetime value", value: r.lifetimeValue === null ? "—" : inr.format(r.lifetimeValue), hint: r.ltvToCac === null ? "Add churn and acquisition cost" : `${r.ltvToCac}× acquisition cost`, tone: r.health ? HEALTH_COPY[r.health].tone : undefined },
          ]} />
          {r.lifetimeValue !== null && toNumber(cac || "0") > 0 && (
            <ResultBlock title="Value vs cost of a customer">
              <BarList items={[
                { label: "Lifetime value", value: r.lifetimeValue, display: inr.format(r.lifetimeValue), tone: r.health === "healthy" ? "good" : r.health === "thin" ? "warn" : "bad" },
                { label: "Cost to win", value: toNumber(cac), display: inr.format(toNumber(cac)), tone: "neutral" },
              ]} />
            </ResultBlock>
          )}
          {r.health && <p>{HEALTH_COPY[r.health].body}</p>}
        </ResultCard>
      )}
    </ToolPanel>
  );
}

// ------------------------------------------------------------- revenue projection

const SCENARIO_LABEL: Record<ScenarioKey, string> = { cautious: "Cautious", expected: "Expected", strong: "Strong" };
const HORIZONS = [{ key: "12", label: "12 months" }, { key: "24", label: "24 months" }, { key: "36", label: "36 months" }] as const;

export function RevenueProjectionTool({ meta }: { meta: IdeaToolMeta }) {
  const [start, setStart] = useState("0");
  const [perMonth, setPerMonth] = useState("");
  const [growth, setGrowth] = useState("5");
  const [churn, setChurn] = useState("3");
  const [price, setPrice] = useState("");
  const [months, setMonths] = useState<(typeof HORIZONS)[number]["key"]>("12");
  const filled = perMonth !== "" && price !== "";
  const r = filled ? projectRevenue({ startingCustomers: toNumber(start || "0"), newCustomersPerMonth: toNumber(perMonth), acquisitionGrowthPct: toNumber(growth || "0"), monthlyChurnPct: toNumber(churn || "0"), pricePerMonth: toNumber(price), months: Number(months) }) : null;
  const expected = r?.kind === "ok" ? r.scenarios.find((s) => s.key === "expected") : undefined;
  const peak = expected ? Math.max(1, ...expected.monthly) : 1;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="DO THE NUMBERS" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <div className="tool-field-row">
          <NumberField label="Paying customers today" value={start} onChange={setStart} step="1" />
          <NumberField label="New customers next month" value={perMonth} onChange={setPerMonth} placeholder="e.g. 20" step="1" />
        </div>
        <div className="tool-field-row">
          <NumberField label="Monthly growth in new customers" value={growth} onChange={setGrowth} suffix="%" />
          <NumberField label="Customers lost per month" value={churn} onChange={setChurn} suffix="%" />
        </div>
        <NumberField label="Average revenue per customer per month (₹)" value={price} onChange={setPrice} placeholder="e.g. 999" />
        <Choice name="horizon" legend="Project over" value={months} onChange={setMonths} options={HORIZONS} />
      </div>
      {!r ? (
        <ResultPlaceholder label={`Monthly revenue in month ${months}`} hint="Add new customers per month and your price." tiles={["Customers", "Yearly run rate", "Total earned", "Range"]} note={PRIVACY_NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : expected && (
        <ResultCard label={`Monthly revenue in month ${months}`} value={inrShort(expected.endMonthlyRevenue)} status="Expected case" tone="neutral" note={`Cautious assumes fewer sign-ups, slower growth and more churn; strong assumes the opposite. A projection, not a forecast. ${PRIVACY_NOTE}`}>
          <div className="mini-chart" aria-hidden="true">
            <div className="mini-chart-bars">{expected.monthly.map((v, i) => <span key={i} style={{ height: `${Math.max(2, (v / peak) * 100)}%` }} />)}</div>
            <div className="mini-chart-axis"><span>Month 1</span><span>Month {months}</span></div>
          </div>
          <StatGrid items={[
            { label: "Paying customers", value: num.format(expected.endCustomers) },
            { label: "Yearly run rate", value: inrShort(expected.annualRunRate) },
            { label: "Total earned", value: inrShort(expected.totalRevenue), hint: `Over ${months} months` },
            { label: "Range across cases", value: `${inrShort(r.scenarios[0].endMonthlyRevenue)}–${inrShort(r.scenarios[2].endMonthlyRevenue)}`, hint: "Monthly revenue" },
          ]} />
          <ResultBlock title="Three cases">
            <div className="tool-table-wrap">
              <table className="tool-table">
                <caption className="visually-hidden">Revenue by scenario after {months} months</caption>
                <thead><tr><th scope="col">Case</th><th scope="col">Customers</th><th scope="col">Monthly</th><th scope="col">Total</th></tr></thead>
                <tbody>
                  {r.scenarios.map((sc) => (
                    <tr key={sc.key} className={sc.key === "expected" ? "is-current" : undefined}>
                      <th scope="row">{SCENARIO_LABEL[sc.key]}</th><td>{num.format(sc.endCustomers)}</td><td>{inrShort(sc.endMonthlyRevenue)}</td><td>{inrShort(sc.totalRevenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ResultBlock>
        </ResultCard>
      )}
    </ToolPanel>
  );
}
