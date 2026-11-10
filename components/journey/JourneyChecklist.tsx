"use client";

import Link from "next/link";
import { ArrowUpRight, Check, MapPin } from "lucide-react";
import type { ResolvedLink } from "@/lib/journey/links";
import type { JourneyStageSlug } from "@/lib/journey/stages";
import type { ChecklistItemData } from "@/lib/journey/views";
import { useJourneyProgress } from "./journey-store";

type Props = {
  stage: JourneyStageSlug;
  stageLabel: string;
  items: ChecklistItemData[];
};

function ItemLink({ link }: { link: ResolvedLink }) {
  const body = <><span className="journey-link-kind">{link.kind}</span>{link.label}<ArrowUpRight size={13} aria-hidden="true" /></>;
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className="journey-link">
      {body}<span className="visually-hidden"> (official site, opens in a new tab)</span>
    </a>
  ) : (
    <Link href={link.href} className="journey-link">{body}</Link>
  );
}

/** The stage checklist. Ticks and "my stage" are saved in this browser only. */
export default function JourneyChecklist({ stage, stageLabel, items }: Props) {
  const { progress, toggleItem, setStage } = useJourneyProgress();
  const doneCount = items.filter((i) => progress.done.includes(i.id)).length;
  const isMyStage = progress.stage === stage;
  const percent = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <div className="journey-checklist">
      <div className="journey-checklist-head">
        <div>
          <h2 id="checklist-heading">Your checklist</h2>
          <p className="journey-progress-text" aria-live="polite">{doneCount} of {items.length} done</p>
        </div>
        <button
          type="button"
          className={`button ${isMyStage ? "button-light" : "button-red"} journey-stage-button`}
          aria-pressed={isMyStage}
          onClick={() => setStage(isMyStage ? null : stage)}
        >
          <MapPin size={16} aria-hidden="true" /> {isMyStage ? "This is my stage" : "Mark as my stage"}
        </button>
      </div>
      <div className="journey-progress" aria-hidden="true"><span style={{ transform: `scaleX(${percent / 100})` }} /></div>

      <ul className="journey-items" aria-labelledby="checklist-heading">
        {items.map((item) => {
          const isDone = progress.done.includes(item.id);
          return (
            <li key={item.id} id={`step-${item.id}`} className={`journey-item${isDone ? " is-done" : ""}`}>
              <input type="checkbox" id={`ji-${item.id}`} className="journey-check-input" checked={isDone} onChange={() => toggleItem(item.id)} />
              <label htmlFor={`ji-${item.id}`} className="journey-check">
                <span className="journey-check-box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
                <span className="journey-check-copy">
                  <strong>{item.title}</strong>
                  <span>{item.why}</span>
                </span>
              </label>
              {item.links.length > 0 && (
                <div className="journey-links">{item.links.map((l) => <ItemLink key={l.href} link={l} />)}</div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="journey-saved-note">
        Saved on this device only. Nothing you tick is sent to Founder Circle. {isMyStage ? `You've marked "${stageLabel}" as your stage.` : ""}
      </p>
    </div>
  );
}
