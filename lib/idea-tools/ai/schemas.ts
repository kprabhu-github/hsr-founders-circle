// Inputs and structured outputs for the AI-assisted founder tools. Pure: safe to import
// in tests and on the client. The server-only Claude call lives in claude.server.ts.
import { z } from "zod";

export type AiToolKind = "idea-validator" | "competition-analyzer" | "audience-finder";

export const INPUT_LIMITS = { idea: { min: 30, max: 1200 }, customer: 300, location: 80, competitors: 400 } as const;

export interface AiToolInput {
  idea: string;
  customer: string; // optional: who it's for
  location: string; // where they'll start; defaults to India
  competitors: string; // optional: alternatives the founder already knows (competition only)
}

export type InputCheck = { ok: true; data: AiToolInput } | { ok: false; message: string };

/** Collapses whitespace, strips control characters and caps length. */
function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function validateAiInput(raw: Record<string, unknown>): InputCheck {
  const idea = clean(raw.idea, INPUT_LIMITS.idea.max);
  if (idea.length < INPUT_LIMITS.idea.min) {
    return { ok: false, message: `Describe the idea in at least ${INPUT_LIMITS.idea.min} characters: the problem, who has it and what you'd build.` };
  }
  return {
    ok: true,
    data: {
      idea,
      customer: clean(raw.customer, INPUT_LIMITS.customer),
      location: clean(raw.location, INPUT_LIMITS.location) || "India",
      competitors: clean(raw.competitors, INPUT_LIMITS.competitors),
    },
  };
}

const score = z.object({ score: z.number().int().min(1).max(10), reason: z.string() });
const shortList = z.array(z.string()).max(6);

export const IdeaValidationSchema = z.object({
  verdict: z.enum(["pursue", "refine", "rethink"]),
  summary: z.string(),
  scores: z.object({ demand: score, competition: score, buildEase: score, revenue: score }),
  strengths: shortList,
  risks: shortList,
  assumptionsToTest: shortList,
  firstExperiment: z.string(),
});

export const CompetitionSchema = z.object({
  summary: z.string(),
  competitors: z.array(z.object({
    name: z.string(),
    kind: z.enum(["direct", "indirect", "workaround"]),
    whatTheyDo: z.string(),
    weakness: z.string(),
    confidence: z.enum(["high", "medium", "low"]),
  })).max(8),
  gaps: shortList,
  positioning: z.string(),
  toVerify: shortList,
});

export const AudienceSchema = z.object({
  segment: z.object({ name: z.string(), description: z.string() }),
  profile: z.object({
    whoTheyAre: z.string(),
    triggers: shortList,
    pains: shortList,
    currentAlternatives: shortList,
    buyingCriteria: shortList,
  }),
  whereToFind: shortList,
  interviewQuestions: shortList,
  avoidForNow: shortList,
});

export type IdeaValidation = z.infer<typeof IdeaValidationSchema>;
export type Competition = z.infer<typeof CompetitionSchema>;
export type Audience = z.infer<typeof AudienceSchema>;

export type AiToolOutput =
  | { kind: "idea-validator"; data: IdeaValidation }
  | { kind: "competition-analyzer"; data: Competition }
  | { kind: "audience-finder"; data: Audience };
