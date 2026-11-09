"use client";

import { Choice, ToolPanel } from "@/components/FounderTools";
import { AREA_TITLES, itemsForStage, summariseDataRoom, type DataRoomArea, type RoundStage } from "@/lib/idea-tools/data-room";
import type { DataRoomStatus } from "@/lib/idea-tools/raise-workspace";
import { NumberedSteps, ResultBlock, ResultCard, ScoreRing, StatGrid, type Tone } from "./result";
import { useWorkspaceSection } from "./raise-store";
import RaiseWorkspaceBar from "./RaiseWorkspaceBar";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";

const STAGES = [{ key: "pre_seed", label: "Pre-seed or angel round" }, { key: "seed", label: "Seed round" }] as const;
const STATUS_LABEL: Record<DataRoomStatus, string> = { missing: "Not started", in_progress: "In progress", ready: "Ready", not_needed: "Doesn't apply" };
const STATUS_ORDER: readonly DataRoomStatus[] = ["missing", "in_progress", "ready", "not_needed"];
const MISSING_SHOWN = 8;

const toneFor = (percent: number): Tone => (percent >= 80 ? "good" : percent >= 40 ? "warn" : "bad");

export function DataRoomTool({ meta }: { meta: IdeaToolMeta }) {
  const [stage, setStage] = useWorkspaceSection("stage");
  const [statuses, setStatuses] = useWorkspaceSection("dataRoom");
  const items = itemsForStage(stage);
  const areas = (Object.keys(AREA_TITLES) as DataRoomArea[]).filter((a) => items.some((i) => i.area === a));
  const s = summariseDataRoom(stage, statuses);
  const setStatus = (id: string, status: DataRoomStatus) => setStatuses((prev) => ({ ...prev, [id]: status }));

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="PREPARE THE RAISE" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        <RaiseWorkspaceBar />
        <Choice<RoundStage> name="stage" legend="Which round are you preparing for?" value={stage} onChange={setStage} options={STAGES} />
        {areas.map((area) => (
          <div key={area} className="tool-question-group">
            <h3>{AREA_TITLES[area]}</h3>
            <ul className="data-room-list">
              {items.filter((i) => i.area === area).map((item) => {
                const status = statuses[item.id] ?? "missing";
                return (
                  <li key={item.id} className={`data-room-item is-${status}`}>
                    <label htmlFor={`dr-${item.id}`}>
                      <strong>{item.title}{item.optional && <small> · if it applies</small>}</strong>
                      <span>{item.why}</span>
                    </label>
                    <select id={`dr-${item.id}`} value={status} onChange={(e) => setStatus(item.id, e.target.value as DataRoomStatus)}>
                      {STATUS_ORDER.map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
                    </select>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <ResultCard
        label="Data room ready" value={s.percentReady} unit="%" visual={<ScoreRing value={s.percentReady} />}
        status={s.missing.length === 0 ? "Everything on the list is ready" : `${s.missing.length} still to gather`} tone={toneFor(s.percentReady)}
        note="A checklist of what investors usually ask for, not legal advice. Your lawyer or company secretary can confirm what applies to you. Saved in this browser only."
      >
        <StatGrid items={[
          { label: "Ready", value: s.readyCount, hint: `Of ${s.applicable.length} that apply` },
          { label: "In progress", value: s.inProgressCount },
        ]} />
        {s.missing.length > 0 && (
          <ResultBlock title="Gather next">
            <NumberedSteps steps={s.missing.slice(0, MISSING_SHOWN).map((i) => i.title)} />
            {s.missing.length > MISSING_SHOWN && <p className="result-hint">And {s.missing.length - MISSING_SHOWN} more in the list.</p>}
          </ResultBlock>
        )}
      </ResultCard>
    </ToolPanel>
  );
}
