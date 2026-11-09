"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ArrowUpRight, Check, Circle, Sparkles } from "lucide-react";
import { EmbeddedTool } from "@/components/FounderTools";
import { RAISE_KIT_STAGES, stageProgress, toolProgress, type ToolProgress } from "@/lib/idea-tools/raise-kit";
import { getIdeaTool, type IdeaToolSlug } from "@/lib/idea-tools/registry";
import IdeaToolView from "./IdeaToolView";
import { useRaiseWorkspace } from "./raise-store";

const PROGRESS_LABEL: Record<NonNullable<ToolProgress>, string> = { saved: "Saved in this browser", ready: "Your company profile is ready" };

function ProgressMark({ state }: { state: ToolProgress | undefined }) {
  if (state === "saved") return <span className="kit-mark is-saved" title={PROGRESS_LABEL.saved}><Check size={12} aria-hidden="true" /><span className="visually-hidden">{PROGRESS_LABEL.saved}</span></span>;
  if (state === "ready") return <span className="kit-mark is-ready" title={PROGRESS_LABEL.ready}><Circle size={8} aria-hidden="true" /><span className="visually-hidden">{PROGRESS_LABEL.ready}</span></span>;
  return null;
}

/**
 * The Raise Kit on /resources/investors: five stages as tabs, and the selected tool running
 * right here, sharing the same browser workspace as the standalone tool pages.
 */
export default function RaiseKitWorkbench({ aiReady }: { aiReady: boolean }) {
  const baseId = useId();
  const ws = useRaiseWorkspace();
  const progress = toolProgress(ws);
  const [stageIndex, setStageIndex] = useState(0);
  const [toolByStage, setToolByStage] = useState<Partial<Record<number, IdeaToolSlug>>>({});
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const stage = RAISE_KIT_STAGES[stageIndex];
  const slug = toolByStage[stageIndex] ?? stage.tools[0];
  const meta = getIdeaTool(slug);
  const next = RAISE_KIT_STAGES[stageIndex + 1];

  function selectStage(i: number, focus = false) {
    setStageIndex(i);
    if (focus) tabs.current[i]?.focus();
  }

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>) {
    const last = RAISE_KIT_STAGES.length - 1;
    const moves: Record<string, number> = { ArrowRight: stageIndex === last ? 0 : stageIndex + 1, ArrowLeft: stageIndex === 0 ? last : stageIndex - 1, Home: 0, End: last };
    if (!(event.key in moves)) return;
    event.preventDefault();
    selectStage(moves[event.key], true);
  }

  function goToNextStage() {
    if (!next) return;
    selectStage(stageIndex + 1, true);
    tabs.current[stageIndex + 1]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  return (
    <div className="raise-kit">
      <div className="raise-kit-stages" role="tablist" aria-label="Raise Kit stages">
        {RAISE_KIT_STAGES.map((s, i) => {
          const p = stageProgress(s, progress);
          const selected = i === stageIndex;
          return (
            <button
              key={s.key} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab"
              id={`${baseId}-tab-${s.key}`} aria-controls={`${baseId}-panel`} aria-selected={selected} tabIndex={selected ? 0 : -1}
              className={`raise-kit-stage${selected ? " is-active" : ""}${p.done === p.total ? " is-complete" : ""}`}
              onClick={() => selectStage(i)} onKeyDown={handleTabKeys}
            >
              <span className="raise-kit-stage-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="raise-kit-stage-title">{s.title}</span>
              <span className="raise-kit-stage-meta">
                {p.done > 0 ? `${p.done} of ${p.total} saved` : `${s.tools.length} tool${s.tools.length === 1 ? "" : "s"}`}
              </span>
              <span className="raise-kit-stage-bar" aria-hidden="true"><span style={{ width: `${(p.done / p.total) * 100}%` }} /></span>
            </button>
          );
        })}
      </div>

      <div className="raise-kit-panel" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${stage.key}`}>
        <div className="raise-kit-panel-head">
          <p className="raise-kit-outcome"><span>You&rsquo;ll leave with</span>{stage.outcome}</p>
          {stage.tools.length > 1 && (
            <div className="raise-kit-switch" role="group" aria-label={`Tools for ${stage.title.toLowerCase()}`}>
              {stage.tools.map((t) => {
                const tool = getIdeaTool(t);
                if (!tool) return null;
                return (
                  <button key={t} type="button" aria-pressed={t === slug} className={t === slug ? "is-active" : undefined} onClick={() => setToolByStage((m) => ({ ...m, [stageIndex]: t }))}>
                    <span className="raise-kit-switch-title">{tool.title}<ProgressMark state={progress[t]} /></span>
                    <span className="raise-kit-switch-tag">{tool.needs === "ai" ? <><Sparkles size={11} aria-hidden="true" />AI · members</> : "No sign-in"}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {meta && (
          <div className="raise-kit-tool" key={slug}>
            <EmbeddedTool heading="h3" idPrefix={`kit-${slug}`}>
              <IdeaToolView meta={meta} aiReady={aiReady} redditReady={false} />
            </EmbeddedTool>
          </div>
        )}

        <div className="raise-kit-panel-foot">
          <Link href={`/resources/tools/${slug}`} className="inline-link">Open {meta?.title.toLowerCase()} on its own page<ArrowUpRight size={14} aria-hidden="true" /></Link>
          {next && (
            <button type="button" className="button button-red raise-kit-next" onClick={goToNextStage}>
              Next: {next.title.toLowerCase()}<ArrowRight size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
