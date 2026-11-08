import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateMarketSize } from "./market-size.ts";
import { calculateProfitability } from "./profitability.ts";
import { projectRevenue } from "./revenue.ts";
import { estimateMvpCost } from "./mvp-cost.ts";
import { buildLaunchTimeline } from "./launch-timeline.ts";
import { scoreIdea, type Ratings } from "./idea-score.ts";
import { assessRisk, RISK_QUESTIONS, type Answer } from "./risk.ts";
import { scoreProblemFit } from "./problem-fit.ts";

// ------------------------------------------------------------- market size

test("market size narrows total to serviceable to obtainable", () => {
  const r = calculateMarketSize({ totalCustomers: 100_000, annualValuePerCustomer: 12_000, reachablePct: 20, winnablePct: 5 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.total, 1_200_000_000);
  assert.equal(r.serviceable, 240_000_000);
  assert.equal(r.obtainable, 12_000_000);
  assert.equal(r.obtainableCustomers, 1_000);
  assert.deepEqual(r.warnings, []);
});

test("market size warns about an ambitious share and rejects bad percentages", () => {
  const r = calculateMarketSize({ totalCustomers: 1000, annualValuePerCustomer: 1000, reachablePct: 100, winnablePct: 30 });
  assert.equal(r.kind === "ok" && r.warnings.length, 2);
  assert.equal(calculateMarketSize({ totalCustomers: 1000, annualValuePerCustomer: 1000, reachablePct: 120, winnablePct: 5 }).kind, "invalid");
  assert.equal(calculateMarketSize({ totalCustomers: 0, annualValuePerCustomer: 1000, reachablePct: 10, winnablePct: 5 }).kind, "invalid");
});

// ------------------------------------------------------------- profitability

test("profitability computes margin, break-even, payback and LTV:CAC", () => {
  const r = calculateProfitability({ pricePerMonth: 1000, variableCostPerMonth: 200, fixedMonthlyCosts: 400_000, acquisitionCost: 4000, monthlyChurnPct: 5 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.marginPerCustomer, 800);
  assert.equal(r.marginPct, 80);
  assert.equal(r.breakEvenCustomers, 500);
  assert.equal(r.paybackMonths, 5);
  assert.equal(r.lifetimeMonths, 20);
  assert.equal(r.lifetimeValue, 16_000);
  assert.equal(r.ltvToCac, 4);
  assert.equal(r.health, "healthy");
});

test("profitability flags a negative margin and leaves LTV empty without churn", () => {
  assert.equal(calculateProfitability({ pricePerMonth: 100, variableCostPerMonth: 150, fixedMonthlyCosts: 0, acquisitionCost: 0, monthlyChurnPct: 0 }).kind, "negative_margin");
  const r = calculateProfitability({ pricePerMonth: 100, variableCostPerMonth: 50, fixedMonthlyCosts: 0, acquisitionCost: 0, monthlyChurnPct: 0 });
  assert.ok(r.kind === "ok" && r.lifetimeValue === null && r.ltvToCac === null && r.paybackMonths === null);
});

// ------------------------------------------------------------- revenue

test("revenue projection returns three ordered scenarios of the right length", () => {
  const r = projectRevenue({ startingCustomers: 10, newCustomersPerMonth: 20, acquisitionGrowthPct: 5, monthlyChurnPct: 3, pricePerMonth: 500, months: 12 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  const [cautious, expected, strong] = r.scenarios;
  assert.equal(expected.monthly.length, 12);
  assert.ok(cautious.endMonthlyRevenue < expected.endMonthlyRevenue && expected.endMonthlyRevenue < strong.endMonthlyRevenue);
  assert.equal(expected.annualRunRate, expected.endMonthlyRevenue * 12);
});

test("revenue projection with no churn or growth adds customers linearly", () => {
  const r = projectRevenue({ startingCustomers: 0, newCustomersPerMonth: 10, acquisitionGrowthPct: 0, monthlyChurnPct: 0, pricePerMonth: 100, months: 3 });
  assert.ok(r.kind === "ok");
  if (r.kind !== "ok") return;
  assert.deepEqual(r.scenarios[1].monthly, [1000, 2000, 3000]);
  assert.equal(r.scenarios[1].totalRevenue, 6000);
  assert.equal(projectRevenue({ startingCustomers: 0, newCustomersPerMonth: 0, acquisitionGrowthPct: 0, monthlyChurnPct: 0, pricePerMonth: 100, months: 3 }).kind, "invalid");
});

// ------------------------------------------------------------- MVP cost

test("MVP cost adds platform and features and ranges the estimate", () => {
  const r = estimateMvpCost({ platform: "web", features: ["accounts", "payments", "payments"], design: "kit", weeklyTeamCost: 50_000 });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.equal(r.baseWeeks, 7.5); // 5 + 1 + 1.5, duplicate ignored
  assert.equal(r.weeksLow, 7);
  assert.equal(r.weeksHigh, 11);
  assert.equal(r.costLow, 350_000);
  assert.equal(r.contingency, 110_000);
  assert.equal(r.costHigh, 660_000);
});

test("MVP cost adds custom design and needs a team cost", () => {
  const r = estimateMvpCost({ platform: "web", features: [], design: "custom", weeklyTeamCost: 10_000 });
  assert.ok(r.kind === "ok" && r.baseWeeks === 6.3 && r.lines.some((l) => l.label === "Custom design"));
  assert.equal(estimateMvpCost({ platform: "web", features: [], design: "kit", weeklyTeamCost: 0 }).kind, "invalid");
});

// ------------------------------------------------------------- launch timeline

test("launch timeline from an idea runs every phase in order", () => {
  const r = buildLaunchTimeline({ startDate: "2027-01-04", stage: "idea", capacity: "solo_full_time" });
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.deepEqual(r.phases.map((p) => p.key), ["validate", "build", "beta", "prelaunch", "launch", "learn"]);
  assert.equal(r.totalWeeks, 22);
  assert.equal(r.phases[0].startWeek, 1);
  assert.equal(r.phases[4].startWeek, 18);
  assert.equal(r.launchDate.toDateString(), new Date("2027-05-03T00:00:00").toDateString());
});

test("launch timeline skips done phases and stretches part-time work", () => {
  const beta = buildLaunchTimeline({ startDate: "2027-01-04", stage: "beta", capacity: "solo_full_time" });
  assert.ok(beta.kind === "ok" && beta.phases[0].key === "beta" && beta.phases[0].endWeek === 2);
  const partTime = buildLaunchTimeline({ startDate: "2027-01-04", stage: "idea", capacity: "part_time" });
  assert.ok(partTime.kind === "ok" && partTime.totalWeeks > 22);
  assert.equal(buildLaunchTimeline({ startDate: "not-a-date", stage: "idea", capacity: "part_time" }).kind, "invalid");
});

// ------------------------------------------------------------- idea score

const all = (n: number): Ratings => ({ pain: n, frequency: n, willingness: n, market: n, room: n, fit: n, reach: n, buildEase: n });

test("idea score runs from 0 to 100 with bands", () => {
  assert.deepEqual([scoreIdea(all(1)).score, scoreIdea(all(5)).score, scoreIdea(all(3)).score], [0, 100, 50]);
  assert.equal(scoreIdea(all(5)).band, "strong");
  assert.equal(scoreIdea(all(1)).band, "rethink");
});

test("idea score names the weakest heavily weighted areas", () => {
  const r = scoreIdea({ ...all(5), pain: 1, buildEase: 1 });
  assert.equal(r.weakest[0], "pain");
  assert.ok(!r.strengths.includes("pain"));
});

// ------------------------------------------------------------- risk

test("risk is low when every answer is no and high when every answer is yes", () => {
  const answer = (a: Answer) => Object.fromEntries(RISK_QUESTIONS.map((q) => [q.id, a]));
  const low = assessRisk(answer("no"));
  assert.equal(low.overall, "low");
  assert.equal(low.topActions.length, 0);
  const high = assessRisk(answer("yes"));
  assert.equal(high.overall, "high");
  assert.ok(high.areas.every((a) => a.level === "high" && a.actions.length === 3));
});

test("risk puts 'yes' answers ahead of 'not sure' in the top actions", () => {
  const answers: Record<string, Answer> = Object.fromEntries(RISK_QUESTIONS.map((q) => [q.id, "no" as Answer]));
  answers.m1 = "unsure";
  answers.f1 = "yes";
  const r = assessRisk(answers);
  assert.match(r.topActions[0], /runway|raise/i);
  assert.equal(r.areas.find((a) => a.area === "money")?.level, "medium");
});

// ------------------------------------------------------------- problem-solution fit

test("problem-solution fit moves through the stages as evidence grows", () => {
  assert.equal(scoreProblemFit({}).stage, "unconfirmed");
  const problemOnly = scoreProblemFit({ interviews: "25", priority: "most", workaround: "money" });
  assert.equal(problemOnly.problemScore, 50);
  assert.equal(problemOnly.stage, "problem_only");
  const strong = scoreProblemFit({ interviews: "25", priority: "most", workaround: "money", commitment: "paid", tested: "used", retention: "most" });
  assert.equal(strong.total, 100);
  assert.equal(strong.stage, "strong");
  assert.equal(strong.nextSteps.length, 0);
});

test("problem-solution fit suggests problem-side steps first", () => {
  const r = scoreProblemFit({ interviews: "1_9", priority: "most", workaround: "money" });
  assert.match(r.nextSteps[0], /Interview/);
});
