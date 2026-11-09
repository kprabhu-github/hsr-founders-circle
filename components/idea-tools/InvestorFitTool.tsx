"use client";

import Link from "next/link";
import type { ChangeEvent } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { Choice, ToolPanel } from "@/components/FounderTools";
import { buildInvestorFit, HELP_LABEL, INVESTOR_KIND_COPY, STAGE_LABEL, type CompanyStage, type HelpArea } from "@/lib/idea-tools/investor-fit";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";
import { NumberField, inrShort, toNumber } from "./fields";
import { useWorkspaceFields } from "./raise-store";
import RaiseWorkspaceBar from "./RaiseWorkspaceBar";
import { Callout, ResultBlock, ResultCard, ResultError, ResultPlaceholder, StatGrid } from "./result";

const STAGES = (Object.keys(STAGE_LABEL) as CompanyStage[]).map((key) => ({ key, label: STAGE_LABEL[key] }));
const HELP = Object.keys(HELP_LABEL) as HelpArea[];
const NOTE = "Rules of thumb for Indian startups, not investment advice. Saved in this browser only.";

export function InvestorFitTool({ meta }: { meta: IdeaToolMeta }) {
  const model = useWorkspaceFields("model", {});
  const { get, field } = useWorkspaceFields("brief", { stage: "mvp", raiseAmount: model.get("raiseAmount"), location: "Bengaluru" });
  const stage = get("stage") as CompanyStage;
  const help = get("help").split(",").filter((h): h is HelpArea => HELP.includes(h as HelpArea));
  const setHelp = field("help").onChange;
  const toggle = (h: HelpArea) => setHelp((help.includes(h) ? help.filter((x) => x !== h) : [...help, h]).join(","));

  const raw = get("raiseAmount");
  const r = raw !== "" ? buildInvestorFit({ stage, raiseAmount: toNumber(raw), sector: get("sector"), location: get("location"), help }) : null;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="PREPARE THE RAISE" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <RaiseWorkspaceBar />
        <Choice<CompanyStage> name="stage" legend="Where is the company today?" value={stage} onChange={field("stage").onChange} options={STAGES} />
        <NumberField label="How much you plan to raise (₹)" hint={Number(raw) >= 1000 ? `= ${inrShort(Number(raw))}` : "Carries over from the runway model"} {...field("raiseAmount")} placeholder="e.g. 5000000" step="1" />
        <div className="tool-field-row">
          <label className="form-field">Sector <small>Optional</small>
            <input type="text" maxLength={60} {...inputProps(field("sector"))} placeholder="e.g. fintech, D2C, B2B SaaS" />
          </label>
          <label className="form-field">Based in
            <input type="text" maxLength={60} {...inputProps(field("location"))} />
          </label>
        </div>
        <fieldset className="choice-group">
          <legend>Help you want beyond money</legend>
          <div className="tool-checkbox-grid">
            {HELP.map((h) => (
              <label key={h} className="consent-check"><input type="checkbox" checked={help.includes(h)} onChange={() => toggle(h)} /> <span>{HELP_LABEL[h]}</span></label>
            ))}
          </div>
        </fieldset>
      </div>
      {!r ? (
        <ResultPlaceholder label="Start with" hint="Add how much you plan to raise." tiles={["Best fit", "Usual instrument", "Timeline", "Your brief"]} note={NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : (
        <ResultCard label="Start with" value={INVESTOR_KIND_COPY[r.fits[0]].title} textValue status={`For a ${inrShort(toNumber(raw))} round`} tone={r.cautions.length ? "warn" : "good"} note={NOTE}>
          {r.cautions.map((c) => <Callout key={c}><AlertTriangle size={15} aria-hidden="true" />{c}</Callout>)}
          <ResultBlock title="Investors who usually fit">
            <ol className="fit-list">
              {r.fits.map((k) => <li key={k}><strong>{INVESTOR_KIND_COPY[k].title}</strong><span>{INVESTOR_KIND_COPY[k].body}</span></li>)}
            </ol>
          </ResultBlock>
          <StatGrid items={[
            { label: "Usual instrument", value: r.band === "seed" || r.band === "large_seed" || r.band === "series_a" ? "Priced round" : "Convertible", hint: r.instrument },
            { label: "Typical timeline", value: r.band === "very_small" ? "Weeks" : "Months", hint: r.timeline },
          ]} />
          <ResultBlock title="Your brief">
            <p className="brief-text">{r.brief}</p>
            <div className="tool-actions">
              <CopyButton text={r.brief} label="Copy the brief" />
              <Link className="button button-light" href="/resources/investors#contribute">Ask the Circle for readiness help</Link>
            </div>
            <p className="tool-hint">Paste it into the readiness request. Organizers suggest a next step, and an introduction only when there&rsquo;s real fit and both sides agree.</p>
          </ResultBlock>
          <Link className="tool-next-link" href="/resources/funding">Browse funders by stage in the funding directory<ArrowRight size={15} aria-hidden="true" /></Link>
        </ResultCard>
      )}
    </ToolPanel>
  );
}

function inputProps({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return { value, onChange: (e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value) };
}
