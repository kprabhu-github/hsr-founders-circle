"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { JourneyStageSlug } from "@/lib/journey/stages";
import type { StageCardData } from "@/lib/journey/views";
import { useJourneyProgress } from "./journey-store";

type Props = {
  stages: StageCardData[];
  /** The stage being viewed, when the map is used as navigation on a stage page. */
  current?: JourneyStageSlug;
  /** Compact: one line per stage, for the top of a stage page. */
  isCompact?: boolean;
};

/** The seven stages in order, with this browser's progress and chosen stage. */
export default function JourneyMap({ stages, current, isCompact = false }: Props) {
  const { progress } = useJourneyProgress();
  const listRef = useRef<HTMLOListElement>(null);

  // In the compact strip, bring the stage being viewed into sight on narrow screens.
  useEffect(() => {
    if (!isCompact) return;
    const strip = listRef.current?.parentElement;
    const active = listRef.current?.querySelector<HTMLElement>(".journey-stop.is-current");
    if (!strip || !active) return;
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
  }, [isCompact, current]);

  return (
    <ol ref={listRef} className={`journey-map${isCompact ? " is-compact" : ""}`}>
      {stages.map((s, i) => {
        const done = s.itemIds.filter((id) => progress.done.includes(id)).length;
        const isMine = progress.stage === s.slug;
        const isCurrent = current === s.slug;
        const isComplete = done > 0 && done === s.itemIds.length;
        return (
          <li key={s.slug} className={`journey-stop${isMine ? " is-mine" : ""}${isCurrent ? " is-current" : ""}${isComplete ? " is-complete" : ""}`}>
            <Link href={`/resources/journey/${s.slug}`} aria-current={isCurrent ? "page" : undefined}>
              <span className="journey-stop-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className="journey-stop-copy">
                <strong>{s.label}</strong>
                {!isCompact && <span className="journey-stop-summary">{s.summary}</span>}
                <span className="journey-stop-meta">
                  {isMine && <span className="journey-mine-tag"><MapPin size={12} aria-hidden="true" /> Your stage</span>}
                  {!isCompact && <span>{done} of {s.itemIds.length} done</span>}
                </span>
              </span>
              {!isCompact && <ArrowUpRight size={18} aria-hidden="true" className="journey-stop-arrow" />}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
