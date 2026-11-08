"use client";

import { useState, useTransition, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { ToolPanel } from "@/components/FounderTools";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useSignedInMember } from "@/components/useSignedInMember";
import { runAiToolAction, type ToolActionResult } from "@/app/resources/tools/actions";
import { INPUT_LIMITS, type AiToolKind, type AiToolOutput } from "@/lib/idea-tools/ai/schemas";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";
import { ResultError, ResultNotice, ResultPlaceholder } from "./result";
import { AiResult } from "./AiResults";

const AI_NOTE = "AI-generated and unverified. Check facts, names and claims before you rely on them. What you type is sent to our AI provider to produce this, and isn't stored by us.";

const PLACEHOLDER_TILES: Record<AiToolKind, string[]> = {
  "idea-validator": ["Demand", "Competition", "Ease to build", "Revenue"],
  "competition-analyzer": ["Direct rivals", "Workarounds", "Gaps", "Positioning"],
  "audience-finder": ["Who they are", "Triggers", "Where to find them", "Questions to ask"],
};

const RESULT_LABEL: Record<AiToolKind, string> = { "idea-validator": "Verdict", "competition-analyzer": "Competitive landscape", "audience-finder": "Start with" };

/** Signed-out and not-connected states, shared with the Reddit tool. */
export function AccessNotice({ signedIn, ready, label, service, note }: { signedIn: boolean; ready: boolean; label: string; service: string; note: string }) {
  const pathname = usePathname();
  if (!ready) {
    return <ResultNotice label={label} title="Coming soon" body={`${service} is being connected. The form works, and results will appear here once it's live.`} note={note} />;
  }
  if (!signedIn) {
    return (
      <ResultNotice label={label} title="Sign in to run this" body="This tool is free for Circle members. Signing in keeps it fair for everyone and protects it from abuse." note={note}>
        <GoogleSignInButton next={pathname} />
      </ResultNotice>
    );
  }
  return null;
}

type State = { kind: "idle" } | { kind: "done"; result: ToolActionResult<AiToolOutput> };

export function AiTool({ meta, kind, ready }: { meta: IdeaToolMeta; kind: AiToolKind; ready: boolean }) {
  const pathname = usePathname();
  const me = useSignedInMember(pathname);
  const [idea, setIdea] = useState("");
  const [customer, setCustomer] = useState("");
  const [location, setLocation] = useState("Bengaluru, India");
  const [competitors, setCompetitors] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  const tooShort = idea.trim().length < INPUT_LIMITS.idea.min;
  const canRun = ready && me.signedIn && !tooShort && !pending;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!canRun) return;
    startTransition(async () => {
      const result = await runAiToolAction(kind, { idea, customer, location, competitors });
      setState({ kind: "done", result });
    });
  }

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="RESEARCH THE MARKET" title={meta.title} intro={meta.intro}>
      <form className="tool-form" onSubmit={submit}>
        <label className="form-field">Your idea
          <small>The problem, who has it and what you&rsquo;d build. {idea.trim().length}/{INPUT_LIMITS.idea.max}</small>
          <textarea rows={6} maxLength={INPUT_LIMITS.idea.max} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="e.g. Kirana store owners track customer credit in paper notebooks and lose money when entries go missing. A WhatsApp-based ledger that reminds customers to pay." />
        </label>
        <div className="tool-field-row">
          <label className="form-field">Who it&rsquo;s for <small>Optional</small>
            <input type="text" maxLength={INPUT_LIMITS.customer} value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="e.g. Neighbourhood grocery owners" />
          </label>
          <label className="form-field">Where you&rsquo;ll start
            <input type="text" maxLength={INPUT_LIMITS.location} value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
        </div>
        {kind === "competition-analyzer" && (
          <label className="form-field">Alternatives you already know <small>Optional. Helps the analysis start from what you&rsquo;ve seen.</small>
            <input type="text" maxLength={INPUT_LIMITS.competitors} value={competitors} onChange={(e) => setCompetitors(e.target.value)} placeholder="e.g. Khatabook, OkCredit, paper notebooks" />
          </label>
        )}
        <button type="submit" className="button button-red tool-submit" disabled={!canRun} aria-disabled={!canRun}>
          <Sparkles size={16} aria-hidden="true" /> {pending ? "Analysing…" : "Analyse my idea"}
        </button>
        {ready && me.signedIn && tooShort && idea.length > 0 && <p className="tool-hint">Add a little more detail: at least {INPUT_LIMITS.idea.min} characters.</p>}
      </form>
      <AiToolResult kind={kind} ready={ready} signedIn={me.signedIn} pending={pending} state={state} />
    </ToolPanel>
  );
}

function AiToolResult({ kind, ready, signedIn, pending, state }: { kind: AiToolKind; ready: boolean; signedIn: boolean; pending: boolean; state: State }) {
  const label = RESULT_LABEL[kind];
  const gate = <AccessNotice signedIn={signedIn} ready={ready} label={label} service="AI analysis" note={AI_NOTE} />;
  if (!ready || !signedIn) return gate;
  if (pending) return <ResultNotice label={label} title="Analysing your idea" body="This usually takes 20–60 seconds. Keep this page open." busy note={AI_NOTE} />;
  if (state.kind === "idle") return <ResultPlaceholder label={label} hint="Describe your idea and press Analyse." tiles={PLACEHOLDER_TILES[kind]} note={AI_NOTE} />;

  const r = state.result;
  switch (r.status) {
    case "ok": return <AiResult output={r.data} remaining={r.remaining} note={AI_NOTE} />;
    case "invalid": return <ResultError message={r.message} />;
    case "error": return <ResultError message={r.message} />;
    case "limited": return <ResultNotice label={label} title="Daily limit reached" body={`You've used today's AI analyses. Try again in about ${r.retryMinutes} minutes.`} tone="warn" note={AI_NOTE} />;
    case "signed_out": case "not_configured": return gate;
  }
}
