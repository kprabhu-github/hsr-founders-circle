// Funding directory types. Every entry comes from the funder's own official page and
// states only what that page states; anything unpublished stays null or empty.

export type FunderType = "vc" | "angel" | "accelerator" | "incubator" | "government" | "corporate" | "foundation";
export type Stage = "idea" | "pre-seed" | "seed" | "series-a" | "growth";
export type Offer = "equity" | "grant" | "debt" | "credits" | "mixed";
export type Applications = "rolling" | "cohort" | "closed" | "unknown";

export interface Funder {
  slug: string;
  name: string;
  type: FunderType;
  summary: string; // our words
  offers: Offer | null;
  stages: Stage[];
  sectors: string[];
  cheque: { minInr: number | null; maxInr: number | null; text: string } | null;
  location: "india" | "global";
  city: string | null;
  applyUrl: string | null;
  websiteUrl: string;
  applications: Applications;
  deadline: string | null; // YYYY-MM-DD, only when printed on the official page
  cohortNote: string | null;
  sourceUrl: string;
  lastChecked: string; // YYYY-MM-DD
}

export const TYPE_LABELS: Record<FunderType, string> = {
  vc: "VC fund", angel: "Angel network", accelerator: "Accelerator", incubator: "Incubator", government: "Government", corporate: "Corporate programme", foundation: "Foundation",
};

export const STAGE_LABELS: Record<Stage, string> = {
  idea: "Idea", "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", growth: "Growth",
};

export const OFFER_LABELS: Record<Offer, string> = {
  equity: "Equity investment", grant: "Grant", debt: "Debt / loan", credits: "Credits & perks", mixed: "Mixed support",
};

export const APPLICATION_LABELS: Record<Applications, string> = {
  rolling: "Applications open any time", cohort: "Applies in batches", closed: "Not taking applications", unknown: "Check their site",
};
