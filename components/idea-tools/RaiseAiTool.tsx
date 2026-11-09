"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Choice, ToolPanel } from "@/components/FounderTools";
import { useSignedInMember } from "@/components/useSignedInMember";
import { runRaiseAiAction, type ToolActionResult } from "@/app/resources/tools/actions";
import {
  PROFILE_FIELDS, REQUIRED_PROFILE, TERMS_LIMITS, UPDATE_FIELDS,
  type InvestorType, type ProfileKey, type RaiseAiKind, type RaiseAiOutput, type UpdateKey,
} from "@/lib/idea-tools/raise-ai/schemas";
import { raiseNumbersFrom } from "@/lib/idea-tools/raise-ai/numbers";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";
import { AccessNotice } from "./AiTools";
import { inrShort } from "./fields";
import { useRaiseWorkspace, useWorkspaceFields } from "./raise-store";
import RaiseWorkspaceBar from "./RaiseWorkspaceBar";
import { RaiseAiResult } from "./RaiseAiResults";
import { ResultError, ResultNotice, ResultPlaceholder } from "./result";

const AI_NOTE = "AI-generated draft. Check every fact and number before you use it. What you type is sent to our AI provider to produce this, and isn't stored by us.";

const COPY: Record<RaiseAiKind, { label: string; button: string; busy: string; tiles: string[] }> = {
  "business-plan": { label: "Business plan", button: "Write my plan", busy: "Writing your plan", tiles: ["Summary", "Market", "Business model", "Financials"] },
  "pitch-coach": { label: "Questions to prepare", button: "Prepare my questions", busy: "Preparing the hard questions", tiles: ["Likely questions", "Why they ask", "Strong answers", "Weak spots"] },
  "investor-update": { label: "Investor update", button: "Draft my update", busy: "Drafting your update", tiles: ["Subject", "TL;DR", "Highlights", "Asks"] },
  "pitch-deck": { label: "Pitch deck", button: "Draft my deck", busy: "Drafting your slides", tiles: ["Problem", "Solution", "Traction", "The ask"] },
  "term-explainer": { label: "What you're being offered", button: "Explain these terms", busy: "Reading the terms", tiles: ["Instrument", "Key numbers", "Clauses", "Ask your lawyer"] },
};

const INVESTOR_OPTIONS = [{ key: "angel", label: "Angels or a network" }, { key: "seed_fund", label: "A seed fund" }, { key: "accelerator", label: "An accelerator" }] as const;

type State = { kind: "idle" } | { kind: "done"; result: ToolActionResult<RaiseAiOutput> };

function TextField({ label, value, onChange, max, rows, hint, required }: { label: string; value: string; onChange: (v: string) => void; max: number; rows: number; hint?: string; required?: boolean }) {
  return (
    <label className="form-field"><span>{label}{required && <span className="required-mark" aria-hidden="true"> *</span>}</span>
      {hint && <small>{hint}</small>}
      {rows > 0
        ? <textarea rows={rows} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} required={required} />
        : <input type="text" maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} required={required} />}
    </label>
  );
}

/** The company story, saved in the workspace and shared by the plan, coach and deck. */
function ProfileFields() {
  const { field } = useWorkspaceFields("profile", { location: "Bengaluru, India" });
  return (
    <fieldset className="tool-question-group profile-fields">
      <legend><h3>Your company</h3></legend>
      <p className="tool-hint">Write it once: the business plan, pitch coach and deck all use it. Facts only. The AI won&rsquo;t make up numbers.</p>
      {(Object.keys(PROFILE_FIELDS) as ProfileKey[]).map((k) => (
        <TextField key={k} label={PROFILE_FIELDS[k].label} max={PROFILE_FIELDS[k].max} rows={PROFILE_FIELDS[k].rows} required={REQUIRED_PROFILE.includes(k)} {...field(k)} />
      ))}
    </fieldset>
  );
}

function NumbersSummary({ count, raise }: { count: number; raise?: number }) {
  if (count === 0) {
    return <p className="tool-hint">No numbers yet. Fill in the <Link href="/resources/tools/raise-model">runway model</Link> first and the AI will use your runway, burn and revenue instead of leaving gaps.</p>;
  }
  return <p className="tool-hint">Using {count} figures from your runway model and dilution calculator{raise ? `, including a ${inrShort(raise)} raise` : ""}.</p>;
}

export function RaiseAiTool({ meta, kind, ready }: { meta: IdeaToolMeta; kind: RaiseAiKind; ready: boolean }) {
  const pathname = usePathname();
  const me = useSignedInMember(pathname);
  const ws = useRaiseWorkspace();
  const [investorType, setInvestorType] = useState<InvestorType>("seed_fund");
  const [update, setUpdate] = useState<Record<UpdateKey, string>>({ month: "", highlights: "", metrics: "", lowlights: "", asks: "" });
  const [terms, setTerms] = useState(""); // deliberately not saved: term sheets are confidential
  const [state, setState] = useState<State>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  const numbers = raiseNumbersFrom(ws.model, ws.dilution);
  const companyName = ws.profile.companyName ?? "";
  const usesProfile = kind === "business-plan" || kind === "pitch-coach" || kind === "pitch-deck";
  const canRun = ready && me.signedIn && !pending;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!canRun) return;
    const payload = kind === "term-explainer" ? { terms }
      : kind === "investor-update" ? { companyName, update, numbers }
      : { profile: ws.profile, numbers, investorType };
    startTransition(async () => setState({ kind: "done", result: await runRaiseAiAction(kind, payload) }));
  }

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="PREPARE THE RAISE" title={meta.title} intro={meta.intro}>
      <form className="tool-form" onSubmit={submit}>
        {kind !== "term-explainer" && <RaiseWorkspaceBar />}
        {usesProfile && <ProfileFields />}
        {usesProfile && <Choice<InvestorType> name="investor-type" legend="Who is this for?" value={investorType} onChange={setInvestorType} options={INVESTOR_OPTIONS} />}
        {kind === "investor-update" && (
          <>
            <CompanyNameField />
            {(Object.keys(UPDATE_FIELDS) as UpdateKey[]).map((k) => (
              <TextField key={k} label={UPDATE_FIELDS[k].label} max={UPDATE_FIELDS[k].max} rows={UPDATE_FIELDS[k].rows} value={update[k]} onChange={(v) => setUpdate((u) => ({ ...u, [k]: v }))}
                hint={k === "metrics" ? "Revenue, users, retention, burn: whatever you track. Only these numbers will appear." : k === "lowlights" ? "Investors trust updates that include the bad news." : undefined} />
            ))}
          </>
        )}
        {kind === "term-explainer" && (
          <label className="form-field">Paste the term sheet, SAFE, iSAFE or note
            <small>Text only, {terms.trim().length}/{TERMS_LIMITS.max}. Remove names and personal details first if you like. Not saved anywhere.</small>
            <textarea rows={14} maxLength={TERMS_LIMITS.max} value={terms} onChange={(e) => setTerms(e.target.value)} />
          </label>
        )}
        {kind !== "term-explainer" && <NumbersSummary count={Object.keys(numbers).length} raise={numbers.raiseAmount} />}
        <button type="submit" className="button button-red tool-submit" disabled={!canRun} aria-disabled={!canRun}>
          <Sparkles size={16} aria-hidden="true" /> {pending ? `${COPY[kind].busy}…` : COPY[kind].button}
        </button>
      </form>
      <RaiseAiOutputPanel kind={kind} ready={ready} signedIn={me.signedIn} pending={pending} state={state} companyName={companyName} />
    </ToolPanel>
  );
}

function CompanyNameField() {
  const { field } = useWorkspaceFields("profile", {});
  return <TextField label={PROFILE_FIELDS.companyName.label} max={PROFILE_FIELDS.companyName.max} rows={0} required {...field("companyName")} />;
}

function RaiseAiOutputPanel({ kind, ready, signedIn, pending, state, companyName }: { kind: RaiseAiKind; ready: boolean; signedIn: boolean; pending: boolean; state: State; companyName: string }) {
  const { label, busy, tiles } = COPY[kind];
  const gate = <AccessNotice signedIn={signedIn} ready={ready} label={label} service="AI drafting" note={AI_NOTE} />;
  if (!ready || !signedIn) return gate;
  if (pending) return <ResultNotice label={label} title={busy} body="This usually takes 30–90 seconds. Keep this page open." busy note={AI_NOTE} />;
  if (state.kind === "idle") return <ResultPlaceholder label={label} hint="Fill in the form and press the button." tiles={tiles} note={AI_NOTE} />;

  const r = state.result;
  switch (r.status) {
    case "ok": return <RaiseAiResult output={r.data} remaining={r.remaining} note={AI_NOTE} companyName={companyName || "Your company"} />;
    case "invalid": case "error": return <ResultError message={r.message} />;
    case "limited": return <ResultNotice label={label} title="Daily limit reached" body={`You've used today's AI runs. Try again in about ${r.retryMinutes} minutes.`} tone="warn" note={AI_NOTE} />;
    case "signed_out": case "not_configured": return gate;
  }
}
