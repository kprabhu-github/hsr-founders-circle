// Investor-fit brief: which kinds of investor usually back a company at this stage and size,
// and a short brief the founder can paste into a readiness request. Rules of thumb for India,
// not a list of investors: the Circle doesn't publish investor contacts.
import { allNonNegative, type Invalid } from "./shared.ts";

export type CompanyStage = "idea" | "mvp" | "revenue" | "growing";
export type HelpArea = "hiring" | "customers" | "product" | "next_round" | "compliance";

export const STAGE_LABEL: Record<CompanyStage, string> = {
  idea: "Idea or prototype", mvp: "Product live, early users", revenue: "Paying customers", growing: "Growing revenue month on month",
};
export const HELP_LABEL: Record<HelpArea, string> = {
  hiring: "Hiring", customers: "Customer introductions", product: "Product and tech", next_round: "The next round", compliance: "Legal and compliance",
};

export type InvestorKind = "grants" | "angels" | "angel_networks" | "accelerators" | "pre_seed_funds" | "seed_funds";

export const INVESTOR_KIND_COPY: Record<InvestorKind, { title: string; body: string }> = {
  grants: { title: "Government grants and incubators", body: "Schemes such as the Startup India Seed Fund give grants or debt through incubators for proof of concept and early trials, without taking equity." },
  angels: { title: "Angel investors", body: "Individuals, often founders or operators, who write small cheques early and decide quickly. Pick angels whose experience matches your problem." },
  angel_networks: { title: "Angel networks and syndicates", body: "Groups that pool cheques from many angels into one round, with a screening and pitch process that takes a few weeks." },
  accelerators: { title: "Accelerators", body: "Programs that invest a fixed amount for equity alongside a cohort, mentors and a demo day. Strong for first-time founders." },
  pre_seed_funds: { title: "Pre-seed and micro VC funds", body: "Small funds that lead or anchor early rounds and often help with the next raise." },
  seed_funds: { title: "Seed-stage VC funds", body: "Funds that lead priced seed rounds, usually wanting clear early traction and a path to a Series A." },
};

export interface InvestorFitInput {
  stage: CompanyStage;
  raiseAmount: number; // ₹
  sector: string;
  location: string;
  help: HelpArea[];
}

export interface InvestorFit {
  kind: "ok";
  band: "very_small" | "small" | "seed" | "large_seed" | "series_a";
  fits: InvestorKind[]; // best first
  instrument: string;
  timeline: string;
  cautions: string[];
  brief: string; // plain text for the readiness request
}

export type InvestorFitResult = Invalid | InvestorFit;

const LAKH = 100_000;
const CRORE = 10_000_000;

function bandFor(amount: number): InvestorFit["band"] {
  if (amount < 25 * LAKH) return "very_small";
  if (amount < 1.5 * CRORE) return "small";
  if (amount < 8 * CRORE) return "seed";
  if (amount < 25 * CRORE) return "large_seed";
  return "series_a";
}

const FITS: Record<InvestorFit["band"], InvestorKind[]> = {
  very_small: ["grants", "angels", "accelerators"],
  small: ["angels", "angel_networks", "accelerators", "pre_seed_funds"],
  seed: ["pre_seed_funds", "angel_networks", "seed_funds"],
  large_seed: ["seed_funds", "pre_seed_funds"],
  series_a: ["seed_funds"],
};

const INSTRUMENT: Record<InvestorFit["band"], string> = {
  very_small: "Usually a grant, or an iSAFE or convertible note from angels, so you don't have to agree a valuation yet.",
  small: "Often an iSAFE, convertible note or CCD; sometimes a small priced round in CCPS led by an angel network.",
  seed: "Commonly a priced round in CCPS with a lead investor, though some pre-seed funds use convertibles.",
  large_seed: "Usually a priced round in CCPS with a lead fund, a board seat and a full shareholders' agreement.",
  series_a: "A priced Series A in CCPS. This is beyond what these tools are built for.",
};

const TIMELINE: Record<InvestorFit["band"], string> = {
  very_small: "Weeks for angels; grants run on the scheme's own schedule.",
  small: "Plan for 2–4 months from first meeting to money in the bank.",
  seed: "Plan for 3–6 months, including diligence and documentation.",
  large_seed: "Plan for 4–6 months, including diligence and documentation.",
  series_a: "Plan for 4–9 months.",
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1); // keeps acronyms like VC
const fmt = (amount: number) => (amount >= CRORE ? `₹${(amount / CRORE).toFixed(amount % CRORE === 0 ? 0 : 1)} crore` : `₹${Math.round(amount / LAKH)} lakh`);

export function buildInvestorFit(input: InvestorFitInput): InvestorFitResult {
  if (!allNonNegative(input.raiseAmount) || input.raiseAmount < LAKH) return { kind: "invalid", message: "Enter how much you plan to raise: at least ₹1 lakh." };
  if (!STAGE_LABEL[input.stage]) return { kind: "invalid", message: "Choose your stage." };

  const band = bandFor(input.raiseAmount);
  const cautions: string[] = [];
  if (input.stage === "idea" && input.raiseAmount >= 1.5 * CRORE) cautions.push("That's a large round for an idea-stage company. Most investors will want to see users or paying customers first, so consider raising less to get there.");
  if (input.stage === "mvp" && input.raiseAmount >= 8 * CRORE) cautions.push("Seed funds writing this size usually want paying customers. Show revenue or strong usage before you approach them.");
  if (input.stage === "growing" && band === "very_small") cautions.push("With growing revenue you may be able to raise more, or not need outside money yet. Check your runway first.");
  if (band === "series_a") cautions.push("This is Series A territory. The seed tools here will only take you part of the way.");

  const sector = input.sector.trim();
  const location = input.location.trim() || "India";
  const help = input.help.map((h) => lowerFirst(HELP_LABEL[h]));
  const brief = [
    `Stage: ${STAGE_LABEL[input.stage]}.`,
    `Planning to raise about ${fmt(input.raiseAmount)}${sector ? ` for a ${sector} company` : ""}, based in ${location}.`,
    `Looking at: ${FITS[band].map((k) => lowerFirst(INVESTOR_KIND_COPY[k].title)).join(", ")}.`,
    help.length ? `Help wanted beyond money: ${help.join(", ")}.` : "",
    "Would value feedback on readiness before approaching investors.",
  ].filter(Boolean).join(" ");

  return { kind: "ok", band, fits: FITS[band], instrument: INSTRUMENT[band], timeline: TIMELINE[band], cautions, brief };
}
