"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, Check, CircleHelp, X } from "lucide-react";
import {
  COMPANY_TYPES, ENTITY_LABELS, calculateRunway, checkDpiitEligibility, recommendCompanyType,
  type CheckResult, type CompanyTypeAnswers, type EntityType,
} from "@/lib/founder-tools";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const monthYear = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

function Choice<T extends string>({ name, legend, value, options, onChange }: {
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

function ToolPanel({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section className="tool-panel" id={id} aria-labelledby={`${id}-title`}>
      <div className="tool-panel-intro">
        <span className="eyebrow">{eyebrow}</span>
        <h2 id={`${id}-title`}>{title}</h2>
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
      <div className="tool-result" aria-live="polite">
        <span className="tool-result-label">Start by looking at</span>
        <strong className="tool-result-title">{primary.name}</strong>
        <p>{result.reason}</p>
        <div className="tool-result-columns">
          <div><span className="tool-result-label">Good for</span><ul>{primary.goodFor.map((x) => <li key={x}><Check size={15} aria-hidden="true" />{x}</li>)}</ul></div>
          <div><span className="tool-result-label">Watch out for</span><ul>{primary.watchOut.map((x) => <li key={x}><AlertTriangle size={15} aria-hidden="true" />{x}</li>)}</ul></div>
        </div>
        <p className="tool-footnote">Also worth comparing: {result.alternatives.map((a) => COMPANY_TYPES[a].name).join(", ")}. General guidance only, not legal or tax advice.</p>
      </div>
    </ToolPanel>
  );
}

// ------------------------------------------------------------- DPIIT

const RESULT_ICON: Record<CheckResult, ReactNode> = {
  pass: <Check size={16} aria-label="Meets this" />,
  fail: <X size={16} aria-label="Doesn't meet this" />,
  check: <CircleHelp size={16} aria-label="Check this" />,
};

const OVERALL = {
  likely: { title: "You look eligible to apply", body: "You appear to meet the published criteria. DPIIT makes the final decision on your application." },
  check: { title: "Check one or two things first", body: "Nothing rules you out, but confirm the items marked with a question mark before applying." },
  not_yet: { title: "Not eligible as things stand", body: "At least one criterion isn't met. Each item below says what would need to change." },
};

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
      <div className="tool-result" aria-live="polite">
        {!result ? (
          <p className="tool-empty">Add your incorporation date and turnover to see the result.</p>
        ) : (
          <>
            <strong className={`tool-result-title tool-overall-${result.overall}`}>{OVERALL[result.overall].title}</strong>
            <p>{OVERALL[result.overall].body}</p>
            <ul className="tool-checks">
              {result.checks.map((c) => (
                <li key={c.key} className={`tool-check tool-check-${c.result}`}>
                  <span className="tool-check-icon">{RESULT_ICON[c.result]}</span>
                  <span><strong>{c.label}</strong>{c.note}</span>
                </li>
              ))}
            </ul>
            <a className="inline-link" href={applyUrl} target="_blank" rel="noopener noreferrer">Apply on the official Startup India site<span className="visually-hidden"> (opens in a new tab)</span></a>
          </>
        )}
        <p className="tool-footnote">Nothing you enter leaves your browser. Based on the published criteria; DPIIT decides every application.</p>
      </div>
    </ToolPanel>
  );
}

// ------------------------------------------------------------- runway

const STATUS_COPY = {
  critical: "Under six months. Fundraising, cost cuts or revenue need attention now.",
  watch: "Six to twelve months. A good time to plan your next raise or path to profit.",
  healthy: "Over a year. Room to focus, as long as burn doesn't creep up.",
};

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
      <div className="tool-result" aria-live="polite">
        {!result && <p className="tool-empty">Add your cash and monthly expenses to see your runway.</p>}
        {result?.kind === "invalid" && <p className="field-error">{result.message}</p>}
        {result?.kind === "positive" && (
          <>
            <strong className="tool-result-title tool-overall-likely">Cash-flow positive</strong>
            <p>Revenue covers expenses, with {inr.format(result.surplus)} left over each month. Your runway isn&rsquo;t limited by burn.</p>
          </>
        )}
        {result?.kind === "burning" && (
          <>
            <span className="tool-result-label">Runway</span>
            <strong className={`tool-big-number tool-runway-${result.status}`}>{result.months} <small>months</small></strong>
            <p>{STATUS_COPY[result.status]}</p>
            <dl className="tool-facts">
              <div><dt>Net burn</dt><dd>{inr.format(result.netBurn)} / month</dd></div>
              <div><dt>Cash runs out around</dt><dd>{monthYear.format(result.cashOutDate)}</dd></div>
            </dl>
          </>
        )}
        <p className="tool-footnote">Assumes flat expenses and revenue. Nothing you enter leaves your browser.</p>
      </div>
    </ToolPanel>
  );
}
