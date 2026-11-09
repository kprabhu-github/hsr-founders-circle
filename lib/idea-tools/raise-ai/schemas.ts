// Inputs and structured outputs for the AI raise tools (business plan, pitch coach, investor
// update, pitch deck, term-sheet explainer). Pure: safe in tests and on the client.
import { z } from "zod";

export type RaiseAiKind = "business-plan" | "pitch-coach" | "investor-update" | "pitch-deck" | "term-explainer";
export const RAISE_AI_KINDS: readonly RaiseAiKind[] = ["business-plan", "pitch-coach", "investor-update", "pitch-deck", "term-explainer"];

/** The company story, written once and shared by the plan, coach and deck. */
export const PROFILE_FIELDS = {
  companyName: { label: "Company name", max: 80, rows: 0 },
  oneLiner: { label: "What you do, in one sentence", max: 200, rows: 0 },
  problem: { label: "The problem", max: 700, rows: 3 },
  solution: { label: "Your solution", max: 700, rows: 3 },
  customer: { label: "Who pays", max: 300, rows: 0 },
  traction: { label: "Traction so far", max: 700, rows: 3 },
  businessModel: { label: "How you make money", max: 400, rows: 2 },
  competition: { label: "Competition and your edge", max: 500, rows: 2 },
  team: { label: "Team", max: 500, rows: 2 },
  useOfFunds: { label: "What the money is for", max: 400, rows: 2 },
  location: { label: "Where you operate", max: 80, rows: 0 },
} as const;
export type ProfileKey = keyof typeof PROFILE_FIELDS;
export type Profile = Record<ProfileKey, string>;
export const REQUIRED_PROFILE: readonly ProfileKey[] = ["companyName", "oneLiner", "problem", "solution"];

/** Numbers worked out by the no-AI raise tools, so the AI writes from them instead of guessing. */
export const NUMBER_KEYS = [
  "cashToday", "raiseAmount", "monthlyRevenue", "monthlyCosts", "runwayMonths", "breakEvenMonth",
  "revenueYear1", "revenueYear3", "peakBurn", "preMoney", "postMoney", "foundersAfterPct",
] as const;
export type NumberKey = (typeof NUMBER_KEYS)[number];
export type RaiseNumbers = Partial<Record<NumberKey, number>>;

export const UPDATE_FIELDS = {
  month: { label: "Month this update covers", max: 40, rows: 0 },
  highlights: { label: "Highlights", max: 800, rows: 3 },
  metrics: { label: "Key numbers this month", max: 600, rows: 3 },
  lowlights: { label: "What didn't go well", max: 600, rows: 3 },
  asks: { label: "How investors can help", max: 400, rows: 2 },
} as const;
export type UpdateKey = keyof typeof UPDATE_FIELDS;

export const TERMS_LIMITS = { min: 200, max: 15_000 } as const;

export type RaiseAiInput =
  | { kind: "business-plan" | "pitch-coach" | "pitch-deck"; profile: Profile; numbers: RaiseNumbers; investorType: InvestorType }
  | { kind: "investor-update"; companyName: string; update: Record<UpdateKey, string>; numbers: RaiseNumbers }
  | { kind: "term-explainer"; terms: string };

export const INVESTOR_TYPES = ["angel", "seed_fund", "accelerator"] as const;
export type InvestorType = (typeof INVESTOR_TYPES)[number];

export type RaiseInputCheck = { ok: true; data: RaiseAiInput } | { ok: false; message: string };

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Strips control characters, trims and caps. Keeps line breaks when `multiline`. */
export function cleanText(value: unknown, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  const stripped = value.replace(CONTROL_CHARS, "");
  const spaced = multiline ? stripped.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : stripped.replace(/\s+/g, " ");
  return spaced.trim().slice(0, max);
}

const MAX_AMOUNT = 1e13; // ₹10 lakh crore: anything above is a typo

export function cleanNumbers(raw: unknown): RaiseNumbers {
  if (typeof raw !== "object" || raw === null) return {};
  const source = raw as Record<string, unknown>;
  const out: RaiseNumbers = {};
  for (const key of NUMBER_KEYS) {
    const v = source[key];
    if (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= MAX_AMOUNT) out[key] = Math.round(v * 100) / 100;
  }
  return out;
}

function cleanProfile(raw: unknown): Profile {
  const source = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const entries = (Object.keys(PROFILE_FIELDS) as ProfileKey[]).map((k) => [k, cleanText(source[k], PROFILE_FIELDS[k].max, PROFILE_FIELDS[k].rows > 0)]);
  return Object.fromEntries(entries) as Profile;
}

export function validateRaiseInput(kind: unknown, raw: Record<string, unknown>): RaiseInputCheck {
  if (!RAISE_AI_KINDS.includes(kind as RaiseAiKind)) return { ok: false, message: "Unknown tool." };
  const k = kind as RaiseAiKind;

  if (k === "term-explainer") {
    const terms = cleanText(raw.terms, TERMS_LIMITS.max, true);
    if (terms.length < TERMS_LIMITS.min) return { ok: false, message: `Paste the term sheet or SAFE text: at least ${TERMS_LIMITS.min} characters.` };
    return { ok: true, data: { kind: k, terms } };
  }

  if (k === "investor-update") {
    const source = (typeof raw.update === "object" && raw.update !== null ? raw.update : {}) as Record<string, unknown>;
    const update = Object.fromEntries((Object.keys(UPDATE_FIELDS) as UpdateKey[]).map((key) => [key, cleanText(source[key], UPDATE_FIELDS[key].max, true)])) as Record<UpdateKey, string>;
    const companyName = cleanText(raw.companyName, PROFILE_FIELDS.companyName.max);
    if (!companyName) return { ok: false, message: "Add your company name." };
    if (update.highlights.length + update.metrics.length < 40) return { ok: false, message: "Add a few highlights or numbers for the month: at least a couple of sentences." };
    return { ok: true, data: { kind: k, companyName, update, numbers: cleanNumbers(raw.numbers) } };
  }

  const profile = cleanProfile(raw.profile);
  const missing = REQUIRED_PROFILE.filter((key) => profile[key].length < 3);
  if (missing.length) return { ok: false, message: `Fill in: ${missing.map((key) => PROFILE_FIELDS[key].label.toLowerCase()).join(", ")}.` };
  if (profile.problem.length + profile.solution.length < 60) return { ok: false, message: "Say a little more about the problem and your solution." };
  const investorType = INVESTOR_TYPES.includes(raw.investorType as InvestorType) ? (raw.investorType as InvestorType) : "seed_fund";
  return { ok: true, data: { kind: k, profile: { ...profile, location: profile.location || "India" }, numbers: cleanNumbers(raw.numbers), investorType } };
}

// ------------------------------------------------------------- outputs

const para = z.string();
const list = (max: number) => z.array(z.string()).max(max);

export const BusinessPlanSchema = z.object({
  sections: z.array(z.object({
    key: z.enum(["summary", "problem", "solution", "market", "model", "goToMarket", "competition", "team", "financials"]),
    title: z.string(),
    paragraphs: z.array(para).min(1).max(4),
  })).max(9),
  numbersToCheck: list(6), // inconsistencies or numbers that need a source
  gaps: list(6), // what an investor will ask that the founder hasn't covered
});

export const PitchCoachSchema = z.object({
  summary: z.string(),
  questions: z.array(z.object({
    area: z.enum(["problem", "market", "product", "traction", "business_model", "competition", "team", "financials", "the_round"]),
    question: z.string(),
    whyTheyAsk: z.string(),
    strongAnswer: list(4),
    avoid: z.string(),
  })).min(5).max(15),
  weakestAreas: list(4),
});

export const InvestorUpdateSchema = z.object({
  subject: z.string(),
  tldr: z.string(),
  sections: z.array(z.object({ heading: z.string(), bullets: list(6) })).max(5),
  asks: list(4),
  closing: z.string(),
});

export const PitchDeckSchema = z.object({
  slides: z.array(z.object({
    key: z.enum(["title", "problem", "solution", "why_now", "market", "product", "traction", "business_model", "competition", "team", "the_ask"]),
    title: z.string(),
    headline: z.string(),
    bullets: list(4),
    speakerNote: z.string(),
  })).min(8).max(11),
  missing: list(5),
});

export const TermExplainerSchema = z.object({
  instrument: z.enum(["priced_equity", "safe", "isafe", "convertible_note", "ccd", "ccps", "unclear"]),
  summary: z.string(),
  keyNumbers: z.array(z.object({ label: z.string(), value: z.string() })).max(8),
  clauses: z.array(z.object({
    name: z.string(),
    plainEnglish: z.string(),
    rating: z.enum(["standard", "watch", "negotiate"]),
    why: z.string(),
  })).max(20),
  askYourLawyer: list(8),
  notFound: list(6),
});

export type BusinessPlan = z.infer<typeof BusinessPlanSchema>;
export type PitchCoach = z.infer<typeof PitchCoachSchema>;
export type InvestorUpdate = z.infer<typeof InvestorUpdateSchema>;
export type PitchDeck = z.infer<typeof PitchDeckSchema>;
export type TermExplainer = z.infer<typeof TermExplainerSchema>;

export const RAISE_SCHEMAS = {
  "business-plan": BusinessPlanSchema,
  "pitch-coach": PitchCoachSchema,
  "investor-update": InvestorUpdateSchema,
  "pitch-deck": PitchDeckSchema,
  "term-explainer": TermExplainerSchema,
} as const;

export type RaiseAiOutput =
  | { kind: "business-plan"; data: BusinessPlan }
  | { kind: "pitch-coach"; data: PitchCoach }
  | { kind: "investor-update"; data: InvestorUpdate }
  | { kind: "pitch-deck"; data: PitchDeck }
  | { kind: "term-explainer"; data: TermExplainer };
