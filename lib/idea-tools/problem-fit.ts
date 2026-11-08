// Problem–solution fit: scores the evidence you have, not how good the idea sounds.

export type FitQuestionKey = "interviews" | "priority" | "workaround" | "commitment" | "tested" | "retention";

export interface FitOption { key: string; label: string; points: number }
export interface FitQuestion { key: FitQuestionKey; half: "problem" | "solution"; question: string; options: FitOption[]; nextStep: string }

export const FIT_QUESTIONS: FitQuestion[] = [
  { key: "interviews", half: "problem", question: "How many potential customers have you interviewed?", nextStep: "Interview at least 25 people who have the problem. Ask about the last time it happened, not about your idea.", options: [
    { key: "0", label: "None yet", points: 0 }, { key: "1_9", label: "1–9", points: 6 }, { key: "10_24", label: "10–24", points: 12 }, { key: "25", label: "25 or more", points: 17 } ] },
  { key: "priority", half: "problem", question: "How many of them called it one of their top three problems?", nextStep: "Ask people to rank their problems. If yours isn't top three for most, narrow down to the group where it is.", options: [
    { key: "unknown", label: "Didn't ask", points: 0 }, { key: "few", label: "Under a quarter", points: 4 }, { key: "some", label: "A quarter to half", points: 10 }, { key: "most", label: "More than half", points: 17 } ] },
  { key: "workaround", half: "problem", question: "What do they do about it today?", nextStep: "Find people already spending time or money on a fix. That's where demand is proven.", options: [
    { key: "nothing", label: "Nothing", points: 0 }, { key: "time", label: "Spend time on a workaround", points: 9 }, { key: "money", label: "Pay for a workaround", points: 16 } ] },
  { key: "commitment", half: "solution", question: "What's the strongest commitment you've had?", nextStep: "Ask for a real commitment: a letter of intent, a deposit or a paid pilot.", options: [
    { key: "none", label: "None yet", points: 0 }, { key: "waitlist", label: "Waitlist sign-ups", points: 5 }, { key: "loi", label: "Letter of intent or pilot agreed", points: 11 }, { key: "paid", label: "Paid or pre-paid", points: 17 } ] },
  { key: "tested", half: "solution", question: "How far have you tested the solution?", nextStep: "Put a clickable mock-up or a manual version in front of five users and watch them use it.", options: [
    { key: "no", label: "Not yet", points: 0 }, { key: "mockup", label: "Shown a demo or mock-up", points: 7 }, { key: "used", label: "People use a working version", points: 16 } ] },
  { key: "retention", half: "solution", question: "Do people keep using it?", nextStep: "Track whether users come back in week two and week four. Talk to the ones who didn't.", options: [
    { key: "na", label: "No users yet", points: 0 }, { key: "few", label: "A few come back", points: 7 }, { key: "most", label: "Most keep using it", points: 17 } ] },
];

export type FitStage = "unconfirmed" | "problem_only" | "early" | "strong";

export const FIT_STAGE_COPY: Record<FitStage, { title: string; body: string }> = {
  unconfirmed: { title: "Problem not yet confirmed", body: "Before building, prove that enough people have this problem and care about it." },
  problem_only: { title: "Problem confirmed, solution unproven", body: "People have the problem. Now show that your solution is the one they'll use and pay for." },
  early: { title: "Early signs of fit", body: "You have real evidence on both sides. Keep tightening the weakest signal below." },
  strong: { title: "Strong signs of fit", body: "Customers have the problem, use your solution and commit. Time to work on repeatable growth." },
};

const HALF_PASS = 25; // out of 50 per half

export interface FitResult { problemScore: number; solutionScore: number; total: number; stage: FitStage; nextSteps: string[] }

export function scoreProblemFit(answers: Partial<Record<FitQuestionKey, string>>): FitResult {
  const scored = FIT_QUESTIONS.map((q) => {
    const option = q.options.find((o) => o.key === answers[q.key]) ?? q.options[0];
    const max = Math.max(...q.options.map((o) => o.points));
    return { q, points: option.points, gap: max - option.points };
  });
  const sum = (half: "problem" | "solution") => scored.filter((s) => s.q.half === half).reduce((t, s) => t + s.points, 0);
  const problemScore = sum("problem");
  const solutionScore = sum("solution");
  const total = problemScore + solutionScore;
  const stage: FitStage = problemScore < HALF_PASS ? "unconfirmed" : solutionScore < HALF_PASS ? "problem_only" : total >= 80 ? "strong" : "early";
  // Fix the problem half first: solution evidence means little without it.
  const nextSteps = scored
    .filter((s) => s.gap > 0)
    .sort((a, b) => (a.q.half === b.q.half ? b.gap - a.gap : a.q.half === "problem" ? -1 : 1))
    .slice(0, 3)
    .map((s) => s.q.nextStep);
  return { problemScore, solutionScore, total, stage, nextSteps };
}
