// Founder tools: pure functions behind the /resources/tools page (no database, no network).
// Results are general guidance, not legal, tax or financial advice. The UI says so next to
// every result. Re-check the DPIIT numbers against the official Startup India page whenever
// GUIDE_LAST_CHECKED in lib/government-support.ts is updated.

// ------------------------------------------------------------- company type finder

export type CompanyType = "pvt_ltd" | "llp" | "opc" | "sole_prop";

export interface CompanyTypeAnswers {
  founders: "one" | "two_plus";
  raiseEquity: "yes" | "maybe" | "no";
  business: "product" | "services";
  stage: "testing" | "committed";
}

export interface CompanyTypeResult {
  primary: CompanyType;
  alternatives: CompanyType[];
  reason: string;
}

export const COMPANY_TYPES: Record<CompanyType, { name: string; summary: string; goodFor: string[]; watchOut: string[] }> = {
  pvt_ltd: {
    name: "Private Limited Company",
    summary: "The standard structure for startups that plan to raise money from angels or VCs.",
    goodFor: ["Issuing shares to investors", "ESOPs for early employees", "Limited liability for founders", "Eligible for DPIIT startup recognition"],
    watchOut: ["Needs at least two directors and two shareholders", "Most compliance: board meetings, ROC filings and a statutory audit every year"],
  },
  llp: {
    name: "Limited Liability Partnership (LLP)",
    summary: "Limited liability with lighter compliance, for partners who will not raise equity funding.",
    goodFor: ["Service businesses and agencies", "Two or more partners sharing profits", "Fewer annual compliances than a company", "Eligible for DPIIT startup recognition"],
    watchOut: ["Cannot issue shares or ESOPs, so VC funding usually means converting later", "Needs at least two designated partners"],
  },
  opc: {
    name: "One Person Company (OPC)",
    summary: "A company with a single owner: limited liability without needing a co-founder.",
    goodFor: ["Solo founders who want a company from day one", "Limited liability for one person", "Can convert to a private limited company later"],
    watchOut: ["Cannot bring in investors as shareholders without converting", "The member must be an Indian citizen resident in India", "Not named in the DPIIT recognition criteria, so check before you apply"],
  },
  sole_prop: {
    name: "Sole Proprietorship",
    summary: "The simplest way to start trading while you test an idea.",
    goodFor: ["Testing demand before committing", "Freelancers and early services work", "Minimal paperwork (GST, Udyam or a shop licence as needed)"],
    watchOut: ["You are personally liable for business debts", "Cannot take equity investment", "Not eligible for DPIIT startup recognition"],
  },
};

export function recommendCompanyType(answers: CompanyTypeAnswers): CompanyTypeResult {
  const { founders, raiseEquity, business, stage } = answers;

  if (raiseEquity !== "no") {
    return founders === "one"
      ? {
          primary: "pvt_ltd",
          alternatives: ["opc"],
          reason: "Investors almost always expect a private limited company. It needs two directors and two shareholders, so solo founders often add a trusted second person, or start as an OPC and convert before raising.",
        }
      : {
          primary: "pvt_ltd",
          alternatives: ["llp"],
          reason: "You may raise equity, and a private limited company is the structure angels and VCs can invest in. It also lets you offer ESOPs.",
        };
  }

  if (founders === "two_plus") {
    return {
      primary: "llp",
      alternatives: ["pvt_ltd"],
      reason: business === "services"
        ? "You have partners and no plan to raise equity. An LLP gives you limited liability with lighter compliance, which suits service businesses well."
        : "You have partners and no plan to raise equity, so an LLP keeps compliance light. If funding becomes likely, a private limited company is easier to raise into.",
    };
  }

  return stage === "committed"
    ? {
        primary: "opc",
        alternatives: ["sole_prop", "pvt_ltd"],
        reason: "You are building alone and committed. An OPC gives you limited liability without a co-founder, and can convert to a private limited company if you raise later.",
      }
    : {
        primary: "sole_prop",
        alternatives: ["opc"],
        reason: "You are still testing the idea alone. A sole proprietorship lets you start quickly and cheaply; move to an OPC or company once it is working.",
      };
}

// ------------------------------------------------------------- runway calculator

export interface RunwayInput {
  cash: number;
  monthlyExpenses: number;
  monthlyRevenue: number;
}

/** Below this many months, fundraising or cutting costs is urgent. */
export const RUNWAY_CRITICAL_MONTHS = 6;
/** Below this many months, start planning the next raise or path to profit. */
export const RUNWAY_WATCH_MONTHS = 12;

export type RunwayResult =
  | { kind: "invalid"; message: string }
  | { kind: "positive"; surplus: number }
  | { kind: "burning"; netBurn: number; months: number; status: "critical" | "watch" | "healthy"; cashOutDate: Date };

export function calculateRunway(input: RunwayInput, today: Date = new Date()): RunwayResult {
  const values = [input.cash, input.monthlyExpenses, input.monthlyRevenue];
  if (values.some((v) => !Number.isFinite(v) || v < 0)) {
    return { kind: "invalid", message: "Enter amounts of zero or more, in rupees." };
  }

  const netBurn = input.monthlyExpenses - input.monthlyRevenue;
  if (netBurn <= 0) return { kind: "positive", surplus: -netBurn };

  const months = Math.round((input.cash / netBurn) * 10) / 10;
  const status = months < RUNWAY_CRITICAL_MONTHS ? "critical" : months < RUNWAY_WATCH_MONTHS ? "watch" : "healthy";
  const cashOutDate = new Date(today.getFullYear(), today.getMonth() + Math.floor(months), today.getDate());
  return { kind: "burning", netBurn, months, status, cashOutDate };
}

// ------------------------------------------------------------- DPIIT eligibility

/** DPIIT "normal" recognition limits (official Startup India recognition page). */
export const DPIIT_MAX_AGE_YEARS = 10;
export const DPIIT_MAX_TURNOVER_CRORE = 200;

export type EntityType = "pvt_ltd" | "llp" | "partnership" | "cooperative" | "opc" | "sole_prop" | "not_registered";

export const ENTITY_LABELS: Record<EntityType, string> = {
  pvt_ltd: "Private limited company",
  llp: "LLP",
  partnership: "Registered partnership firm",
  cooperative: "Cooperative society",
  opc: "One Person Company",
  sole_prop: "Sole proprietorship",
  not_registered: "Not registered yet",
};

export interface DpiitInput {
  entity: EntityType;
  incorporatedOn: string; // YYYY-MM-DD
  maxTurnoverCrore: number; // highest turnover in any financial year since incorporation
  formedBySplitting: boolean;
  innovative: boolean;
}

export type CheckResult = "pass" | "fail" | "check";

export interface DpiitCheck {
  key: "entity" | "age" | "turnover" | "original" | "innovation";
  label: string;
  result: CheckResult;
  note: string;
}

export interface DpiitResult {
  overall: "likely" | "check" | "not_yet";
  checks: DpiitCheck[];
}

const ACCEPTED_ENTITIES: EntityType[] = ["pvt_ltd", "llp", "partnership", "cooperative"];

function entityCheck(entity: EntityType): DpiitCheck {
  const label = "Company type";
  if (ACCEPTED_ENTITIES.includes(entity)) return { key: "entity", label, result: "pass", note: `${ENTITY_LABELS[entity]} is an accepted structure.` };
  if (entity === "opc") return { key: "entity", label, result: "check", note: "An OPC isn't named in the criteria. Confirm with Startup India before applying." };
  return { key: "entity", label, result: "fail", note: "You need a private limited company, LLP, registered partnership or cooperative society." };
}

function ageCheck(incorporatedOn: string, today: Date): DpiitCheck {
  const label = "Company age";
  const start = new Date(`${incorporatedOn}T00:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(incorporatedOn) || Number.isNaN(start.getTime()) || start > today) {
    return { key: "age", label, result: "fail", note: "Enter a valid incorporation date that isn't in the future." };
  }
  const limit = new Date(start.getFullYear() + DPIIT_MAX_AGE_YEARS, start.getMonth(), start.getDate());
  return today < limit
    ? { key: "age", label, result: "pass", note: `Under ${DPIIT_MAX_AGE_YEARS} years since incorporation.` }
    : { key: "age", label, result: "fail", note: `More than ${DPIIT_MAX_AGE_YEARS} years since incorporation.` };
}

export function checkDpiitEligibility(input: DpiitInput, today: Date = new Date()): DpiitResult {
  const turnoverOk = Number.isFinite(input.maxTurnoverCrore) && input.maxTurnoverCrore >= 0 && input.maxTurnoverCrore <= DPIIT_MAX_TURNOVER_CRORE;
  const checks: DpiitCheck[] = [
    entityCheck(input.entity),
    ageCheck(input.incorporatedOn, today),
    { key: "turnover", label: "Annual turnover", result: turnoverOk ? "pass" : "fail", note: turnoverOk ? `Not above ₹${DPIIT_MAX_TURNOVER_CRORE} crore in any year.` : `Must not exceed ₹${DPIIT_MAX_TURNOVER_CRORE} crore in any financial year.` },
    { key: "original", label: "Original entity", result: input.formedBySplitting ? "fail" : "pass", note: input.formedBySplitting ? "Businesses formed by splitting up or reconstructing an existing one don't qualify." : "Not formed by splitting up an existing business." },
    { key: "innovation", label: "Innovative & scalable", result: input.innovative ? "pass" : "check", note: input.innovative ? "You'll need to describe this clearly in the application." : "DPIIT looks for a new or improved product, process or service, or a scalable model. Think about how yours fits." },
  ];
  const overall = checks.some((c) => c.result === "fail") ? "not_yet" : checks.some((c) => c.result === "check") ? "check" : "likely";
  return { overall, checks };
}
