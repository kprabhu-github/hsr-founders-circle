// Risk check: three statements per area, each answered no / not sure / yes.

export type RiskArea = "market" | "product" | "money" | "team" | "rules";
export type Answer = "no" | "unsure" | "yes";
export type RiskLevel = "low" | "medium" | "high";

export interface RiskQuestion { id: string; area: RiskArea; statement: string; action: string }

export const AREA_LABELS: Record<RiskArea, string> = {
  market: "Market", product: "Product and technology", money: "Money", team: "Team", rules: "Legal and compliance",
};

export const RISK_QUESTIONS: RiskQuestion[] = [
  { id: "m1", area: "market", statement: "We've spoken to fewer than ten potential customers about the problem.", action: "Book ten customer conversations before writing more code." },
  { id: "m2", area: "market", statement: "Customers already have a free workaround they're mostly happy with.", action: "Find the customers for whom the workaround breaks, and start there." },
  { id: "m3", area: "market", statement: "We don't yet know how we'll reach customers beyond friends and family.", action: "Test two channels with a small budget and measure cost per sign-up." },
  { id: "p1", area: "product", statement: "The core feature relies on technology nobody on the team has built before.", action: "Build a throwaway prototype of the hardest part first." },
  { id: "p2", area: "product", statement: "We depend on one platform, marketplace or API we don't control.", action: "Write down what happens if it changes its terms, and keep a fallback." },
  { id: "p3", area: "product", statement: "Data loss, a security breach or downtime would seriously hurt our users.", action: "Set up backups, access controls and monitoring before onboarding real users." },
  { id: "f1", area: "money", statement: "We have less than six months of runway.", action: "Plan a raise, cut costs or bring revenue forward now." },
  { id: "f2", area: "money", statement: "Winning a customer costs more than they pay us in their first year.", action: "Raise prices, improve retention or find a cheaper channel." },
  { id: "f3", area: "money", statement: "Most of our revenue comes from one or two customers or one channel.", action: "Set a target for how much any single customer or channel can be." },
  { id: "t1", area: "team", statement: "We're missing a key skill, such as building, selling or operations.", action: "Find a co-founder, advisor or early hire who covers the gap." },
  { id: "t2", area: "team", statement: "Founders' roles, time commitment and equity aren't written down.", action: "Sign a founders' agreement with vesting while relations are good." },
  { id: "t3", area: "team", statement: "Critical knowledge, passwords or accounts sit with one person.", action: "Document key processes and share access through a password manager." },
  { id: "r1", area: "rules", statement: "We collect personal, financial or health data.", action: "Read up on the DPDP Act, publish a privacy notice and collect only what you need." },
  { id: "r2", area: "rules", statement: "We may need a licence, registration or approval to operate.", action: "Confirm the exact requirements with a lawyer or CA before launch." },
  { id: "r3", area: "rules", statement: "The business model depends on a subsidy, tax rule or policy that could change.", action: "Model the business without it and see if it still works." },
];

const POINTS: Record<Answer, number> = { no: 0, unsure: 1, yes: 2 };

export interface AreaResult { area: RiskArea; level: RiskLevel; points: number; actions: string[] }
export interface RiskResult { areas: AreaResult[]; overall: RiskLevel; topActions: string[] }

function levelFor(points: number, max: number): RiskLevel {
  const share = points / max;
  return share >= 0.6 ? "high" : share >= 0.3 ? "medium" : "low";
}

export function assessRisk(answers: Record<string, Answer>): RiskResult {
  const areas = (Object.keys(AREA_LABELS) as RiskArea[]).map((area) => {
    const qs = RISK_QUESTIONS.filter((q) => q.area === area);
    const points = qs.reduce((s, q) => s + POINTS[answers[q.id] ?? "unsure"], 0);
    const actions = qs.filter((q) => (answers[q.id] ?? "unsure") !== "no").map((q) => q.action);
    return { area, level: levelFor(points, qs.length * 2), points, actions };
  });
  const total = areas.reduce((s, a) => s + a.points, 0);
  const overall = levelFor(total, RISK_QUESTIONS.length * 2);
  // "Yes" answers first, then "not sure", across all areas.
  const topActions = [...RISK_QUESTIONS]
    .filter((q) => (answers[q.id] ?? "unsure") !== "no")
    .sort((a, b) => POINTS[answers[b.id] ?? "unsure"] - POINTS[answers[a.id] ?? "unsure"])
    .slice(0, 3)
    .map((q) => q.action);
  return { areas, overall, topActions };
}
