// Candidate eligibility and explainable ranking for operators. A ranking is a suggestion to a
// person, never permission to contact anyone. "Works in my target industry" is not the same
// as "wants to buy": the reasons below say what matched, nothing more. Pure.
import { INDUSTRIES, type Answers } from "./assessment.ts";
import type { Purpose } from "./states.ts";

export interface CandidateFacts {
  memberId: string;
  name: string;
  accountStatus: string;
  chapterId: string | null;
  purposes: Purpose[]; // what they opted in to
  industries: string[];
  helpNote: string;
  paused: boolean;
  monthlyCap: number;
  pendingLast30Days: number;
  blockedEitherWay: boolean;
  openIntroWithFounder: boolean;
  lastActiveDaysAgo: number | null;
}

export interface FounderFacts {
  memberId: string;
  chapterId: string | null;
  answers: Answers;
}

export type Tier = "high" | "possible" | "not_suitable";

export type CandidateAssessment =
  | { eligible: false; memberId: string; name: string; purpose: Purpose; excludedBecause: string }
  | { eligible: true; memberId: string; name: string; purpose: Purpose; tier: Tier; score: number; reasons: string[] };

const industryLabel = (k: string) => INDUSTRIES.find((i) => i.key === k)?.label ?? k;

/** Hard filters, checked before any ranking. Returns why someone is excluded, or null. */
export function exclusionReason(founder: FounderFacts, c: CandidateFacts, purpose: Purpose): string | null {
  if (c.memberId === founder.memberId) return "This is the founder.";
  if (c.accountStatus !== "active") return "Account isn't active.";
  if (!c.purposes.includes(purpose)) return "Hasn't opted in for this kind of introduction.";
  if (c.paused) return "Has paused introduction requests.";
  if (c.blockedEitherWay) return "One of them has blocked the other.";
  if (c.openIntroWithFounder) return "Already has an open introduction with this founder.";
  if (c.pendingLast30Days >= c.monthlyCap) return "Has reached their monthly limit of requests.";
  return null;
}

const WEIGHTS = { relevance: 30, expertise: 25, permission: 15, stage: 10, geography: 10, availability: 10 } as const;

export function assessCandidate(founder: FounderFacts, c: CandidateFacts, purpose: Purpose): CandidateAssessment {
  const excluded = exclusionReason(founder, c, purpose);
  if (excluded) return { eligible: false, memberId: c.memberId, name: c.name, purpose, excludedBecause: excluded };

  const wanted = Array.isArray(founder.answers.icpIndustries) ? (founder.answers.icpIndustries as string[]) : [];
  const overlap = wanted.filter((k) => c.industries.includes(k));
  const reasons: string[] = [];
  let score = WEIGHTS.permission; // eligible means they opted in for exactly this purpose
  reasons.push(`Opted in as a ${purpose === "partner" ? "channel partner" : purpose === "mentor" ? "go-to-market mentor" : purpose}.`);

  if (overlap.length) {
    const share = overlap.length / Math.max(1, wanted.length);
    // For buyers, industry overlap is the closest signal we have to buying relevance; for others it's network/expertise.
    if (purpose === "buyer") score += Math.round(WEIGHTS.relevance * share) + Math.round(WEIGHTS.expertise * share * 0.5);
    else score += Math.round(WEIGHTS.expertise * share) + Math.round(WEIGHTS.relevance * share * 0.5);
    reasons.push(`Works with ${overlap.map(industryLabel).join(", ")}, which the founder targets.`);
  } else {
    reasons.push("No overlap with the founder's target industries.");
  }

  const early = founder.answers.customerStage === "none" || founder.answers.customerStage === "1_10";
  // Mentors suit any stage; connectors help most early on; buyers and partners want founders with customers.
  const stageFits = purpose === "mentor" || (purpose === "connector" ? true : !early);
  if (stageFits) {
    score += WEIGHTS.stage;
    reasons.push(purpose === "mentor" ? "A mentor suits any stage." : early ? "A connector suits an early-stage founder." : "The founder has customers to point to.");
  }

  if (founder.chapterId && c.chapterId === founder.chapterId) {
    score += WEIGHTS.geography;
    reasons.push("Same chapter.");
  }

  const spare = c.monthlyCap - c.pendingLast30Days;
  const recent = c.lastActiveDaysAgo !== null && c.lastActiveDaysAgo <= 30;
  score += Math.round(WEIGHTS.availability * ((spare / Math.max(1, c.monthlyCap)) * 0.5 + (recent ? 0.5 : 0)));
  reasons.push(`${spare} of ${c.monthlyCap} request${c.monthlyCap === 1 ? "" : "s"} left this month${recent ? ", active recently" : ""}.`);

  const tier: Tier = overlap.length === 0 && purpose !== "mentor" ? "not_suitable" : score >= 70 ? "high" : score >= 45 ? "possible" : "not_suitable";
  return { eligible: true, memberId: c.memberId, name: c.name, purpose, tier, score, reasons };
}

const TIER_ORDER: Record<Tier, number> = { high: 0, possible: 1, not_suitable: 2 };

export function rankCandidates(founder: FounderFacts, candidates: CandidateFacts[], purpose: Purpose): CandidateAssessment[] {
  return candidates
    .map((c) => assessCandidate(founder, c, purpose))
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      if (a.eligible && b.eligible) return TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || b.score - a.score;
      return a.name.localeCompare(b.name);
    });
}

/** Which introduction purposes the founder asked for. */
export function purposesFor(answers: Answers): Purpose[] {
  const helps = Array.isArray(answers.helpTypes) ? (answers.helpTypes as string[]) : [];
  const map: Record<string, Purpose> = { buyer_intro: "buyer", connector_intro: "connector", mentor: "mentor", partner: "partner" };
  return [...new Set(helps.map((h) => map[h]).filter((p): p is Purpose => Boolean(p)))];
}
