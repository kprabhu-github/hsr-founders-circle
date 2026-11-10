// Parsing for the Founder Journey progress saved in the browser (and, in Phase 2, sent to the
// member API). Keeps only known stages and item ids, so stale or hand-edited data can't break a page.
import { JOURNEY_ITEM_IDS, JOURNEY_STAGE_SLUGS, type JourneyStageSlug } from "./stages.ts";

export interface JourneyProgress {
  stage: JourneyStageSlug | null;
  done: readonly string[];
}

export const EMPTY_PROGRESS: JourneyProgress = { stage: null, done: [] };

function isStageSlug(value: unknown): value is JourneyStageSlug {
  return typeof value === "string" && (JOURNEY_STAGE_SLUGS as readonly string[]).includes(value);
}

export function parseProgress(raw: string | null): JourneyProgress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return EMPTY_PROGRESS;
    const { stage, done } = data as { stage?: unknown; done?: unknown };
    const validDone = Array.isArray(done) ? [...new Set(done.filter((d): d is string => typeof d === "string" && JOURNEY_ITEM_IDS.has(d)))] : [];
    return { stage: isStageSlug(stage) ? stage : null, done: validDone };
  } catch {
    return EMPTY_PROGRESS;
  }
}
