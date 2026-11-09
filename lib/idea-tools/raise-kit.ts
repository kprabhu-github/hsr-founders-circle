// The Raise Kit: the raise tools grouped into stages, in the order a founder needs them, and
// which ones already hold saved work in the browser workspace. Pure.
import type { IdeaToolSlug } from "./registry.ts";
import type { RaiseWorkspace } from "./raise-workspace.ts";
import { REQUIRED_PROFILE } from "./raise-ai/schemas.ts";

export type RaiseKitStageKey = "numbers" | "story" | "fit" | "diligence" | "after";

export interface RaiseKitStage {
  key: RaiseKitStageKey;
  title: string;
  outcome: string; // what the founder walks away with
  tools: IdeaToolSlug[];
}

export const RAISE_KIT_STAGES: readonly RaiseKitStage[] = [
  { key: "numbers", title: "The numbers", outcome: "How long your money lasts, how much to raise and what the round costs you in ownership.", tools: ["raise-model", "dilution"] },
  { key: "story", title: "The story", outcome: "A business plan and a ten-slide deck, written from your own facts and figures.", tools: ["business-plan", "pitch-deck"] },
  { key: "fit", title: "The fit", outcome: "Which kinds of investor suit your round, and the hard questions they'll ask.", tools: ["investor-fit", "pitch-coach"] },
  { key: "diligence", title: "Diligence and terms", outcome: "A data room investors can check, and a term sheet you understand clause by clause.", tools: ["data-room", "term-explainer"] },
  { key: "after", title: "After the round", outcome: "Monthly updates that keep investors, and the ones who said not yet, on your side.", tools: ["investor-update"] },
];

export type ToolProgress = "saved" | "ready" | null; // saved work / inputs ready to run / nothing yet

const filled = (values: Record<string, string>, ...keys: string[]) => keys.every((k) => (values[k] ?? "").trim() !== "");

/** What the founder has already done with each tool, judged from the browser workspace only. */
export function toolProgress(ws: RaiseWorkspace): Partial<Record<IdeaToolSlug, ToolProgress>> {
  const profileReady = filled(ws.profile, ...REQUIRED_PROFILE);
  return {
    "raise-model": filled(ws.model, "cashToday", "monthlyCosts") ? "saved" : null,
    "dilution": filled(ws.dilution, "preMoney") ? "saved" : null,
    "investor-fit": filled(ws.brief, "raiseAmount") ? "saved" : null,
    "data-room": Object.values(ws.dataRoom).some((s) => s === "ready" || s === "in_progress") ? "saved" : null,
    // AI drafts aren't stored, so the most we can say is that their inputs are ready.
    "business-plan": profileReady ? "ready" : null,
    "pitch-deck": profileReady ? "ready" : null,
    "pitch-coach": profileReady ? "ready" : null,
  };
}

export function stageProgress(stage: RaiseKitStage, progress: Partial<Record<IdeaToolSlug, ToolProgress>>): { done: number; total: number } {
  return { done: stage.tools.filter((t) => progress[t] === "saved").length, total: stage.tools.length };
}
