"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Choice, ToolPanel } from "@/components/FounderTools";
import { CONTINGENCY_PCT, FEATURES, PLATFORMS, estimateMvpCost, type DesignLevel, type Feature, type Platform } from "@/lib/idea-tools/mvp-cost";
import { buildLaunchTimeline, type Capacity, type Stage } from "@/lib/idea-tools/launch-timeline";
import { NumberField, PRIVACY_NOTE, inrShort, num, shortDate, toNumber } from "./fields";
import { BarList, ResultBlock, ResultCard, ResultError, ResultPlaceholder, StatGrid } from "./result";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";

// ------------------------------------------------------------- MVP cost

const PLATFORM_OPTIONS = (Object.keys(PLATFORMS) as Platform[]).map((k) => ({ key: k, label: PLATFORMS[k].label }));
const DESIGN_OPTIONS = [{ key: "kit", label: "Ready-made UI kit" }, { key: "custom", label: "Custom design" }] as const;

export function MvpCostTool({ meta }: { meta: IdeaToolMeta }) {
  const [platform, setPlatform] = useState<Platform>("web");
  const [features, setFeatures] = useState<Feature[]>(["accounts"]);
  const [design, setDesign] = useState<DesignLevel>("kit");
  const [weekly, setWeekly] = useState("");
  const toggle = (f: Feature) => setFeatures((list) => (list.includes(f) ? list.filter((x) => x !== f) : [...list, f]));
  const r = weekly !== "" ? estimateMvpCost({ platform, features, design, weeklyTeamCost: toNumber(weekly) }) : null;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="PLAN THE BUILD" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <Choice name="platform" legend="What are you building?" value={platform} onChange={setPlatform} options={PLATFORM_OPTIONS} />
        <fieldset className="choice-group">
          <legend>Which features does the first version need?</legend>
          <div className="tool-checkbox-grid">
            {(Object.keys(FEATURES) as Feature[]).map((f) => (
              <label key={f} className="consent-check"><input type="checkbox" checked={features.includes(f)} onChange={() => toggle(f)} /> <span>{FEATURES[f].label}</span></label>
            ))}
          </div>
        </fieldset>
        <Choice name="design" legend="Design" value={design} onChange={setDesign} options={DESIGN_OPTIONS} />
        <NumberField label="What your build team costs per week (₹)" hint="Monthly cost of everyone building it ÷ 4.3. Use real quotes if you have them." value={weekly} onChange={setWeekly} placeholder="e.g. 60000" step="1000" />
      </div>
      {!r ? (
        <ResultPlaceholder label="Rough build cost" hint="Add your weekly team cost to see the range." tiles={["Build time", "Safety buffer", "Low estimate", "High estimate"]} note={PRIVACY_NOTE} />
      ) : r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : (
        <ResultCard label="Rough build cost" value={`${inrShort(r.costLow)} – ${inrShort(r.costHigh)}`} status={`About ${r.weeksLow}–${r.weeksHigh} weeks to build`} tone="neutral" note={`Effort per feature is a planning assumption for a small, experienced team, not a quote. Get two or three real quotes before you commit. ${PRIVACY_NOTE}`}>
          <StatGrid items={[
            { label: "Planned effort", value: `${num.format(r.baseWeeks)} wk`, hint: "Before any overrun" },
            { label: "Safety buffer", value: inrShort(r.contingency), hint: `${CONTINGENCY_PCT}% on the high estimate` },
          ]} />
          <ResultBlock title="Where the time goes">
            <BarList items={r.lines.map((l, i) => ({ label: l.label, value: l.weeks, display: `${num.format(l.weeks)} wk`, tone: i === 0 ? "neutral" as const : undefined }))} />
          </ResultBlock>
        </ResultCard>
      )}
    </ToolPanel>
  );
}

// ------------------------------------------------------------- launch timeline

const STAGE_OPTIONS = [{ key: "idea", label: "Just an idea" }, { key: "prototype", label: "Prototype or demo" }, { key: "beta", label: "Working product" }] as const;
const CAPACITY_OPTIONS = [{ key: "part_time", label: "Part-time" }, { key: "solo_full_time", label: "One person, full-time" }, { key: "small_team", label: "Small full-time team" }] as const;

function nextMonday(): string {
  const d = new Date();
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function LaunchTimelineTool({ meta }: { meta: IdeaToolMeta }) {
  const [startDate, setStartDate] = useState(nextMonday);
  const [stage, setStage] = useState<Stage>("idea");
  const [capacity, setCapacity] = useState<Capacity>("solo_full_time");
  const r = buildLaunchTimeline({ startDate, stage, capacity });

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="PLAN THE BUILD" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <label className="form-field">Start date
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <Choice name="stage" legend="Where are you now?" value={stage} onChange={setStage} options={STAGE_OPTIONS} />
        <Choice name="capacity" legend="Who's working on it?" value={capacity} onChange={setCapacity} options={CAPACITY_OPTIONS} />
      </div>
      {r.kind === "invalid" ? (
        <ResultError message={r.message} />
      ) : (
        <ResultCard label="Launch week starts" value={shortDate.format(r.launchDate)} status={`${r.totalWeeks} weeks, including a month of learning after launch`} tone="good" note={`Phase lengths are planning assumptions. Treat dates as targets and review them weekly. ${PRIVACY_NOTE}`}>
          <ResultBlock title="Plan at a glance">
            <div className="gantt">
              {r.phases.map((p) => (
                <div key={p.key} className={`gantt-row${p.key === "launch" ? " is-launch" : ""}`}>
                  <span title={p.title}>{p.title}</span>
                  <span className="gantt-track" aria-hidden="true"><span style={{ left: `${((p.startWeek - 1) / r.totalWeeks) * 100}%`, width: `${((p.endWeek - p.startWeek + 1) / r.totalWeeks) * 100}%` }} /></span>
                </div>
              ))}
            </div>
          </ResultBlock>
          <StatGrid items={[
            { label: "Start", value: shortDate.format(r.phases[0].startDate) },
            { label: "Learning phase ends", value: shortDate.format(r.phases[r.phases.length - 1].endDate) },
          ]} />
        </ResultCard>
      )}
      {r.kind === "ok" && (
        <ol className="tool-timeline">
          {r.phases.map((p) => (
            <li key={p.key}>
              <span className="tool-timeline-weeks">{p.startWeek === p.endWeek ? `Week ${p.startWeek}` : `Weeks ${p.startWeek}–${p.endWeek}`}</span>
              <div>
                <h3>{p.title}</h3>
                <span className="tool-timeline-dates">{shortDate.format(p.startDate)} – {shortDate.format(p.endDate)}</span>
                <ul>{p.tasks.map((t) => <li key={t}><Check size={14} aria-hidden="true" />{t}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      )}
    </ToolPanel>
  );
}
