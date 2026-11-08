// Weighted idea score. Ratings are 1–5; weights favour evidence of pain and willingness to pay.

export type Dimension =
  | "pain" | "frequency" | "willingness" | "market" | "room" | "fit" | "reach" | "buildEase";

export const DIMENSIONS: Record<Dimension, { label: string; question: string; low: string; high: string; weight: number }> = {
  pain: { label: "Pain", question: "How much does the problem hurt?", low: "Mild annoyance", high: "Costs real money or time", weight: 18 },
  willingness: { label: "Willingness to pay", question: "Do people already pay to solve it?", low: "Nobody pays", high: "They pay today", weight: 18 },
  frequency: { label: "Frequency", question: "How often do they hit the problem?", low: "Once a year", high: "Every day", weight: 10 },
  market: { label: "Market size", question: "How many people or businesses have it?", low: "A small niche", high: "Very many", weight: 12 },
  room: { label: "Room to compete", question: "Can you do clearly better than what exists?", low: "Crowded, no edge", high: "Clear gap", weight: 10 },
  fit: { label: "Founder fit", question: "How well do you know this problem and these customers?", low: "New to it", high: "Lived it for years", weight: 12 },
  reach: { label: "Reachability", question: "How easily can you reach the first 100 customers?", low: "No idea where they are", high: "I know where they gather", weight: 12 },
  buildEase: { label: "Ease to build", question: "How hard is the first useful version to build?", low: "Years of R&D", high: "A few weeks", weight: 8 },
};

export type Ratings = Record<Dimension, number>;
export type ScoreBand = "strong" | "promising" | "needs_work" | "rethink";

export const BAND_COPY: Record<ScoreBand, { title: string; body: string }> = {
  strong: { title: "Strong on paper", body: "The fundamentals look good. The next step is evidence: get people to commit time or money." },
  promising: { title: "Promising, with gaps", body: "Worth pursuing. Work on the weakest areas below before you spend months building." },
  needs_work: { title: "Needs work", body: "Some basics are missing. Sharpen the problem or the customer before building anything." },
  rethink: { title: "Rethink the idea", body: "Little here suggests people need this. Try a different problem, customer or angle." },
};

export interface IdeaScoreResult { score: number; band: ScoreBand; strengths: Dimension[]; weakest: Dimension[] }

export function scoreIdea(ratings: Ratings): IdeaScoreResult {
  const keys = Object.keys(DIMENSIONS) as Dimension[];
  const clamp = (r: number) => (Number.isFinite(r) ? Math.min(5, Math.max(1, Math.round(r))) : 1);
  const score = Math.round(keys.reduce((sum, k) => sum + DIMENSIONS[k].weight * ((clamp(ratings[k]) - 1) / 4), 0));
  const band: ScoreBand = score >= 75 ? "strong" : score >= 55 ? "promising" : score >= 35 ? "needs_work" : "rethink";
  const strengths = keys.filter((k) => clamp(ratings[k]) >= 4);
  // Weakest = biggest weighted shortfall from a perfect 5.
  const weakest = keys
    .filter((k) => clamp(ratings[k]) <= 3)
    .sort((a, b) => DIMENSIONS[b].weight * (5 - clamp(ratings[b])) - DIMENSIONS[a].weight * (5 - clamp(ratings[a])))
    .slice(0, 2);
  return { score, band, strengths, weakest };
}
