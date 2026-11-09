"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { MarkList, ResultBlock, ResultCard, ResultError, ResultPlaceholder, StatGrid, type Tone } from "@/components/idea-tools/result";
import {
  COMPANY_TYPES, ENTITY_LABELS, calculateRunway, checkDpiitEligibility, recommendCompanyType,
  type CompanyTypeAnswers, type EntityType,
} from "@/lib/founder-tools";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const monthYear = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

export function Choice<T extends string>({ name, legend, value, options, onChange }: {
  name: string; legend: string; value: T; options: readonly { key: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="choice-group">
      <legend>{legend}</legend>
      <div className="choice-grid">
        {options.map((o) => (
          <label key={o.key} className="choice">
            <input type="radio" name={name} value={o.key} checked={value === o.key} onChange={() => onChange(o.key)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * When a tool is shown inside another page (the Raise Kit on /resources/investors), its panel
 * must not render a second <h1> or reuse the standalone page's `id="tool"`.
 */
const EmbeddedToolContext = createContext<{ heading: "h2" | "h3"; idPrefix: string } | null>(null);

export function EmbeddedTool({ heading, idPrefix, children }: { heading: "h2" | "h3"; idPrefix: string; children: ReactNode }) {
  return <EmbeddedToolContext.Provider value={{ heading, idPrefix }}>{children}</EmbeddedToolContext.Provider>;
}

export function ToolPanel({ id: ownId, eyebrow, title, intro, children, heading = "h2" }: { id: string; eyebrow: string; title: string; intro: string; children: ReactNode; heading?: "h1" | "h2" }) {
  const embedded = useContext(EmbeddedToolContext);
  const Heading = embedded?.heading ?? heading;
  const id = embedded ? `${embedded.idPrefix}-${ownId}` : ownId;
  return (
    <section className={`tool-panel${embedded ? " is-embedded" : ""}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="tool-panel-intro">
        <span className="eyebrow">{eyebrow}</span>
        <Heading id={`${id}-title`}>{title}</Heading>
        <p>{intro}</p>
      </div>
      <div className="tool-panel-body">{children}</div>
    </section>
  );
}

// ------------------------------------------------------------- company type

export function CompanyTypeFinder() {
  const [answers, setAnswers] = useState<CompanyTypeAnswers>({ founders: "two_plus", raiseEquity: "maybe", business: "product", stage: "committed" });
  const set = <K extends keyof CompanyTypeAnswers>(key: K) => (v: CompanyTypeAnswers[K]) => setAnswers((a) => ({ ...a, [key]: v }));
  const result = recommendCompanyType(answers);
  const primary = COMPANY_TYPES[result.primary];

  return (
    <ToolPanel id="company-type" eyebrow="TOOL 01" title="Find your company type" intro="Four questions, one sensible starting point. Confirm with a CA or CS before you register.">
      <div className="tool-form">
        <Choice name="founders" legend="How many founders?" value={answers.founders} onChange={set("founders")} options={[{ key: "one", label: "Just me" }, { key: "two_plus", label: "Two or more" }]} />
        <Choice name="raise" legend="Will you raise equity from angels or VCs?" value={answers.raiseEquity} onChange={set("raiseEquity")} options={[{ key: "yes", label: "Yes" }, { key: "maybe", label: "Maybe later" }, { key: "no", label: "No" }]} />
        <Choice name="business" legend="What are you building?" value={answers.business} onChange={set("business")} options={[{ key: "product", label: "A product" }, { key: "services", label: "A service business" }]} />
        <Choice name="stage" legend="Where are you?" value={answers.stage} onChange={set("stage")} options={[{ key: "testing", label: "Testing the idea" }, { key: "committed", label: "Committed, building" }]} />
      </div>
      <ResultCard label="Start by looking at" value={primary.name} textValue status={`Also compare: ${result.alternatives.map((a) => COMPANY_TYPES[a].name).join(", ")}`} tone="neutral" note="General guidance only, not legal or tax advice. Confirm with a CA or CS. Nothing you enter leaves your browser.">
        <p>{result.reason}</p>
        <ResultBlock title="Good for">
          <MarkList items={primary.goodFor.map((x) => ({ key: x, mark: "good" as const, text: x }))} />
        </ResultBlock>
        <ResultBlock title="Watch out for">
          <MarkList items={primary.watchOut.map((x) => ({ key: x, mark: "warn" as const, text: x }))} />
        </ResultBlock>
      </ResultCard>
    </ToolPanel>
  );
}

// ------------------------------------------------------------- DPIIT

const OVERALL: Record<"likely" | "check" | "not_yet", { title: string; body: string; tone: Tone }> = {
  likely: { tone: "good", title: "You look eligible to apply", body: "You appear to meet the published criteria. DPIIT makes the final decision on your application." },
  check: { tone: "warn", title: "Check one or two things first", body: "Nothing rules you out, but confirm the items marked with a question mark before applying." },
  not_yet: { tone: "bad", title: "Not eligible as things stand", body: "At least one criterion isn't met. Each item below says what would need to change." },
};

const DPIIT_NOTE = "Based on the published criteria; DPIIT decides every application. Nothing you enter leaves your browser.";

export function DpiitChecker({ applyUrl }: { applyUrl: string }) {
  const [entity, setEntity] = useState<EntityType>("pvt_ltd");
  const [incorporatedOn, setIncorporatedOn] = useState("");
  const [turnover, setTurnover] = useState("");
  const [formedBySplitting, setSplitting] = useState(false);
  const [innovative, setInnovative] = useState(true);

  const ready = incorporatedOn !== "" && turnover !== "";
  const result = ready ? checkDpiitEligibility({ entity, incorporatedOn, maxTurnoverCrore: Number(turnover), formedBySplitting, innovative }) : null;

  return (
    <ToolPanel id="dpiit" eyebrow="TOOL 02" title="Startup India (DPIIT) eligibility check" intro="See whether you meet the published criteria for DPIIT startup recognition before you start the application.">
      <div className="tool-form">
        <label className="form-field">Company type
          <select value={entity} onChange={(e) => setEntity(e.target.value as EntityType)}>
            {(Object.keys(ENTITY_LABELS) as EntityType[]).map((k) => <option key={k} value={k}>{ENTITY_LABELS[k]}</option>)}
          </select>
        </label>
        <div className="tool-field-row">
          <label className="form-field">Date of incorporation
            <input type="date" value={incorporatedOn} onChange={(e) => setIncorporatedOn(e.target.value)} />
          </label>
          <label className="form-field">Highest yearly turnover so far (₹ crore)
            <input type="number" inputMode="decimal" min="0" step="0.01" value={turnover} onChange={(e) => setTurnover(e.target.value)} placeholder="e.g. 1.5" />
          </label>
        </div>
        <label className="consent-check"><input type="checkbox" checked={formedBySplitting} onChange={(e) => setSplitting(e.target.checked)} /> <span>The business was formed by splitting up or restructuring an existing business</span></label>
        <label className="consent-check"><input type="checkbox" checked={innovative} onChange={(e) => setInnovative(e.target.checked)} /> <span>We&rsquo;re building a new or improved product, process or service, or a scalable business model</span></label>
      </div>
      {!result ? (
        <ResultPlaceholder label="DPIIT eligibility" hint="Add your incorporation date and turnover." tiles={["Company type", "Company age", "Annual turnover", "Original entity"]} note={DPIIT_NOTE} />
      ) : (
        <ResultCard label="DPIIT eligibility" value={OVERALL[result.overall].title} textValue status={`${result.checks.filter((c) => c.result === "pass").length} of ${result.checks.length} criteria met`} tone={OVERALL[result.overall].tone} note={DPIIT_NOTE}>
          <p>{OVERALL[result.overall].body}</p>
          <ResultBlock title="Criteria">
            <MarkList items={result.checks.map((c) => ({ key: c.key, mark: c.result, title: c.label, text: c.note }))} />
          </ResultBlock>
          <a className="button button-red result-action" href={applyUrl} target="_blank" rel="noopener noreferrer">Apply on the official Startup India site <ArrowUpRight size={16} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>
        </ResultCard>
      )}
    </ToolPanel>
  );
}

// ------------------------------------------------------------- runway

const STATUS_LABEL: Record<"critical" | "watch" | "healthy", { label: string; tone: Tone }> = {
  critical: { label: "Act now", tone: "bad" },
  watch: { label: "Plan ahead", tone: "warn" },
  healthy: { label: "Comfortable", tone: "good" },
};

const STATUS_COPY = {
  critical: "Under six months. Fundraising, cost cuts or revenue need attention now.",
  watch: "Six to twelve months. A good time to plan your next raise or path to profit.",
  healthy: "Over a year. Room to focus, as long as burn doesn't creep up.",
};

const RUNWAY_NOTE = "Assumes flat expenses and revenue. Nothing you enter leaves your browser.";

export function RunwayCalculator() {
  const [cash, setCash] = useState("");
  const [expenses, setExpenses] = useState("");
  const [revenue, setRevenue] = useState("");
  const ready = cash !== "" && expenses !== "";
  const result = ready ? calculateRunway({ cash: Number(cash), monthlyExpenses: Number(expenses), monthlyRevenue: Number(revenue || 0) }) : null;

  const field = (label: string, value: string, onChange: (v: string) => void, hint?: string) => (
    <label className="form-field">{label}{hint && <small>{hint}</small>}
      <input type="number" inputMode="numeric" min="0" step="1000" value={value} onChange={(e) => onChange(e.target.value)} placeholder="₹" />
    </label>
  );

  return (
    <ToolPanel id="runway" eyebrow="TOOL 03" title="Runway calculator" intro="How many months until the money runs out at today's burn. A quick check before a board update or a hard conversation.">
      <div className="tool-form">
        {field("Cash in the bank (₹)", cash, setCash)}
        {field("Monthly expenses (₹)", expenses, setExpenses, "Salaries, rent, tools, everything")}
        {field("Monthly revenue (₹)", revenue, setRevenue, "Cash actually collected; leave blank if none")}
      </div>
      {!result ? (
        <ResultPlaceholder label="Runway" hint="Add your cash and monthly expenses." tiles={["Net burn", "Cash runs out around"]} note={RUNWAY_NOTE} />
      ) : result.kind === "invalid" ? (
        <ResultError message={result.message} />
      ) : result.kind === "positive" ? (
        <ResultCard label="Runway" value="Cash-flow positive" textValue status="Not limited by burn" tone="good" note={RUNWAY_NOTE}>
          <StatGrid items={[{ label: "Monthly surplus", value: inr.format(result.surplus), tone: "good" }, { label: "Cash runs out", value: "Not at this rate" }]} />
          <p>Revenue covers expenses. Keep an eye on costs as you hire.</p>
        </ResultCard>
      ) : (
        <ResultCard label="Runway" value={result.months} unit="months" status={STATUS_LABEL[result.status].label} tone={STATUS_LABEL[result.status].tone} note={RUNWAY_NOTE}>
          <StatGrid items={[
            { label: "Net burn", value: inr.format(result.netBurn), hint: "Per month, after revenue" },
            { label: "Cash runs out around", value: monthYear.format(result.cashOutDate), tone: STATUS_LABEL[result.status].tone },
          ]} />
          <p>{STATUS_COPY[result.status]}</p>
        </ResultCard>
      )}
    </ToolPanel>
  );
}
