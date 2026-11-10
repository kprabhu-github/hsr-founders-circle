// Plain, serialisable shapes of the journey data for the client components.
import { resolveLink, type ResolvedLink } from "./links.ts";
import { JOURNEY_STAGES, type JourneyStage, type JourneyStageSlug } from "./stages.ts";

export interface StageCardData {
  slug: JourneyStageSlug;
  label: string;
  summary: string;
  itemIds: string[];
}

export interface ChecklistItemData {
  id: string;
  title: string;
  why: string;
  links: ResolvedLink[];
}

export function stageCards(): StageCardData[] {
  return JOURNEY_STAGES.map((s) => ({ slug: s.slug, label: s.label, summary: s.summary, itemIds: s.checklist.map((i) => i.id) }));
}

export function checklistItems(stage: JourneyStage): ChecklistItemData[] {
  return stage.checklist.map((i) => ({
    id: i.id,
    title: i.title,
    why: i.why,
    links: i.links.map(resolveLink).filter((l): l is ResolvedLink => l !== null),
  }));
}

/** The stages either side of `slug`, for previous/next links. */
export function neighbours(slug: JourneyStageSlug): { prev: JourneyStage | null; next: JourneyStage | null } {
  const i = JOURNEY_STAGES.findIndex((s) => s.slug === slug);
  return { prev: JOURNEY_STAGES[i - 1] ?? null, next: JOURNEY_STAGES[i + 1] ?? null };
}
