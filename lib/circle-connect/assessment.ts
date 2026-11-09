// Customer Growth Assessment: questions, branching, cleaning, validation, readiness and brief.
// Pure: no database, no network. Shared by the intake form, server actions and tests.

export const ASSESSMENT_SCHEMA_VERSION = 1;
export const POLICY_VERSION = "cc-2026-11";

type Options = readonly { key: string; label: string }[];
const opts = (pairs: [string, string][]): Options => pairs.map(([key, label]) => ({ key, label }));

export const BUSINESS_MODELS = opts([
  ["b2b_saas", "B2B SaaS"], ["b2c_services", "B2C services"], ["d2c", "D2C / e-commerce"], ["agency", "Agency or professional services"],
  ["marketplace", "Marketplace"], ["manufacturing", "Manufacturing / industrial"], ["other", "Something else"],
]);
export const INDUSTRIES = opts([
  ["saas_tech", "Software and tech"], ["fintech", "Finance and fintech"], ["healthcare", "Healthcare"], ["education", "Education"],
  ["retail", "Retail and e-commerce"], ["fmcg", "FMCG and food"], ["manufacturing", "Manufacturing"], ["logistics", "Logistics"],
  ["real_estate", "Real estate"], ["hospitality", "Hospitality and travel"], ["media", "Media and creators"],
  ["professional", "Professional services"], ["public_sector", "Government and public sector"], ["agriculture", "Agriculture"], ["other", "Other"],
]);
export const COMPANY_SIZES = opts([["consumers", "Individual consumers"], ["micro", "1–10 people"], ["small", "11–50"], ["mid", "51–500"], ["large", "500+"], ["mixed", "Mixed"]]);
export const CUSTOMER_STAGES = opts([["none", "No paying customers yet"], ["1_10", "1–10 paying customers"], ["11_50", "11–50"], ["51_plus", "51 or more"], ["not_sure", "Not sure"]]);
export const BLOCKERS = opts([
  ["unclear_audience", "I'm not sure who my best customer is"], ["few_leads", "Not enough leads"], ["conversion", "Leads don't convert"],
  ["pricing", "Pricing"], ["retention", "Customers don't stay or come back"], ["distribution", "Reaching a new market or channel"], ["other", "Something else"],
]);
export const CHANNELS = opts([
  ["referrals", "Referrals"], ["linkedin", "LinkedIn"], ["cold_email", "Cold email"], ["whatsapp", "WhatsApp"], ["events", "Events"],
  ["content", "Content / SEO"], ["paid_ads", "Paid ads"], ["marketplaces", "Marketplaces"], ["partners", "Partners / resellers"], ["none", "None yet"],
]);
export const GOALS = opts([
  ["interviews", "Customer interviews"], ["qualified_calls", "Qualified sales calls"], ["test_channel", "Test a new channel"],
  ["improve_offer", "Improve my offer or pitch"], ["distribution", "Distribution or partner conversations"],
]);
export const HELP_TYPES = opts([
  ["buyer_intro", "Introduction to a potential buyer"], ["connector_intro", "Introduction to someone who knows buyers"],
  ["mentor", "A go-to-market mentor"], ["workshop", "A workshop or clinic"], ["partner", "A channel or distribution partner"],
]);
const DEAL_SIZES = opts([["under_1l", "Under ₹1 lakh a year"], ["1l_10l", "₹1–10 lakh"], ["10l_plus", "Over ₹10 lakh"], ["not_sure", "Not sure"]]);
const SALES_CYCLES = opts([["days", "Days"], ["weeks", "A few weeks"], ["months", "Months"], ["not_sure", "Not sure"]]);
const D2C_FOCUS = opts([["awareness", "Getting noticed"], ["conversion", "Turning visitors into buyers"], ["repeat", "Repeat purchase"]]);
const MKT_SIDES = opts([["demand", "Buyers / demand side"], ["supply", "Sellers / supply side"], ["both", "Both"]]);
const YES_NO = opts([["yes", "Yes"], ["no", "Not yet"]]);
const PAYERS = opts([["consumer", "Consumers"], ["business", "Businesses"], ["both", "Both"]]);

export type FieldType = "text" | "textarea" | "choice" | "multi" | "url" | "number" | "consent";

export interface Field {
  key: string;
  type: FieldType;
  label: string;
  hint?: string;
  options?: Options;
  max?: number; // characters for text, items for multi, value for number
  required?: boolean;
}

export type Answers = Record<string, string | string[] | number | boolean>;

export type Branch = "b2b" | "d2c" | "services" | "marketplace" | "manufacturing" | null;

export function branchFor(model: unknown): Branch {
  switch (model) {
    case "b2b_saas": return "b2b";
    case "d2c": return "d2c";
    case "b2c_services": case "agency": return "services";
    case "marketplace": return "marketplace";
    case "manufacturing": return "manufacturing";
    default: return null;
  }
}

export interface Step {
  id: string;
  title: string;
  hint?: string;
  fields: Field[];
  when?: (a: Answers) => boolean;
}

const isBranch = (b: Branch) => (a: Answers) => branchFor(a.businessModel) === b;

export const STEPS: readonly Step[] = [
  { id: "offering", title: "What do you offer?", hint: "One or two plain sentences, the way you'd say it to a customer.", fields: [
    { key: "offering", type: "textarea", label: "Describe your offering", max: 200, required: true },
  ] },
  { id: "model", title: "How does the business work?", fields: [
    { key: "businessModel", type: "choice", label: "Business model", options: BUSINESS_MODELS, required: true },
    { key: "payer", type: "choice", label: "Who actually pays?", options: PAYERS, required: true },
    { key: "payerNote", type: "text", label: "Anything to add about who pays?", max: 160 },
  ] },
  { id: "icp", title: "Who is your ideal customer?", hint: "Be specific. \"Heads of HR at 50–500 person IT services firms in Bengaluru\" beats \"SMEs\".", fields: [
    { key: "icpIndustries", type: "multi", label: "Their industry", options: INDUSTRIES, max: 4, required: true },
    { key: "icpCompanySize", type: "choice", label: "Their size", options: COMPANY_SIZES, required: true },
    { key: "icpRole", type: "text", label: "The person who decides to buy", hint: "Job title or describe them", max: 100, required: true },
    { key: "icpGeography", type: "text", label: "Where they are", max: 80, required: true },
  ] },
  { id: "stage", title: "Where are you today?", fields: [
    { key: "customerStage", type: "choice", label: "Paying customers so far", options: CUSTOMER_STAGES, required: true },
    { key: "blocker", type: "choice", label: "What's stopping growth most?", options: BLOCKERS, required: true },
  ] },
  { id: "channels", title: "What have you tried?", fields: [
    { key: "channelsTried", type: "multi", label: "Channels you've already tried", options: CHANNELS, max: 10, required: true },
  ] },
  { id: "b2b", title: "A little more about selling to businesses", when: isBranch("b2b"), fields: [
    { key: "b2bDealSize", type: "choice", label: "Typical deal size", options: DEAL_SIZES },
    { key: "b2bSalesCycle", type: "choice", label: "Typical sales cycle", options: SALES_CYCLES },
    { key: "b2bDemoReady", type: "choice", label: "Can you show a working demo?", options: YES_NO, required: true },
  ] },
  { id: "d2c", title: "A little more about your brand", when: isBranch("d2c"), fields: [
    { key: "d2cCategory", type: "text", label: "Product category", max: 80, required: true },
    { key: "d2cFocus", type: "choice", label: "Where's the biggest gap?", options: D2C_FOCUS, required: true },
  ] },
  { id: "services", title: "A little more about your services", when: isBranch("services"), fields: [
    { key: "svcTypes", type: "text", label: "What services, mainly?", max: 120, required: true },
    { key: "svcDepartment", type: "text", label: "Which team or department buys them?", max: 80 },
    { key: "svcCaseStudy", type: "choice", label: "Do you have a case study or portfolio to share?", options: YES_NO, required: true },
  ] },
  { id: "marketplace", title: "A little more about your marketplace", when: isBranch("marketplace"), fields: [
    { key: "mktSide", type: "choice", label: "Which side are you trying to grow?", options: MKT_SIDES, required: true },
    { key: "mktCity", type: "text", label: "Which city or area?", max: 80 },
    { key: "mktBlocker", type: "text", label: "What's holding activity back?", max: 160 },
  ] },
  { id: "manufacturing", title: "A little more about your products", when: isBranch("manufacturing"), fields: [
    { key: "mfgSegment", type: "text", label: "Which industry or distributor segment?", max: 120, required: true },
    { key: "mfgCertifications", type: "text", label: "Certifications buyers ask for (if any)", max: 160 },
  ] },
  { id: "goal", title: "What would a good next 30 days look like?", fields: [
    { key: "goalKind", type: "choice", label: "Your 30-day goal", options: GOALS, required: true },
    { key: "goalTarget", type: "number", label: "How many? (optional)", hint: "e.g. 5 interviews", max: 100 },
    { key: "helpTypes", type: "multi", label: "What help would be most useful?", options: HELP_TYPES, max: 5, required: true },
  ] },
  { id: "share", title: "Something people can look at", hint: "We never open or fetch this link automatically. It's shown to operators and, if you ask for an introduction, to that person.", fields: [
    { key: "websiteUrl", type: "url", label: "Website, demo or portfolio link (optional)", max: 300 },
    { key: "helpOthers", type: "textarea", label: "Could you help other founders? What with? (optional)", hint: "You choose separately whether to receive introduction requests.", max: 300 },
  ] },
  { id: "consent", title: "How introductions work", fields: [
    { key: "allowSuggest", type: "consent", label: "Operators may share my offering and ideal customer (not my contact details) with people they think could help, when proposing an introduction." },
    { key: "etiquette", type: "consent", label: "I'll make one clear ask per introduction, wait for the other person to accept, and never cold-pitch or bulk follow-up.", required: true },
  ] },
];

export const ALL_FIELDS: readonly Field[] = STEPS.flatMap((s) => s.fields);
const FIELD_BY_KEY = new Map(ALL_FIELDS.map((f) => [f.key, f]));

export function visibleSteps(a: Answers): Step[] {
  return STEPS.filter((s) => !s.when || s.when(a));
}

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function cleanString(v: unknown, max: number, multiline: boolean): string | null {
  if (typeof v !== "string") return null;
  const s = v.replace(CONTROL_CHARS, "");
  const t = (multiline ? s.replace(/[ \t]+/g, " ") : s.replace(/\s+/g, " ")).trim().slice(0, max);
  return t;
}

/** https only, no credentials, no localhost/private hosts. Never fetched by the server. */
export function safeUrl(v: string): string | null {
  try {
    const u = new URL(v.includes("://") ? v : `https://${v}`);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    const host = u.hostname.toLowerCase();
    if (!host.includes(".") || host === "localhost" || /^(\d+\.){3}\d+$/.test(host) || host.endsWith(".local") || host.endsWith(".internal")) return null;
    return u.toString().slice(0, 300);
  } catch {
    return null;
  }
}

/** Keeps known fields with the right types; drops everything else. Safe for drafts. */
export function cleanAnswers(raw: unknown): Answers {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const out: Answers = {};
  for (const field of ALL_FIELDS) {
    const v = source[field.key];
    if (v === undefined || v === null || v === "") continue;
    switch (field.type) {
      case "text": case "textarea": {
        const s = cleanString(v, field.max ?? 200, field.type === "textarea");
        if (s) out[field.key] = s;
        break;
      }
      case "url": {
        const s = typeof v === "string" ? v.trim() : "";
        if (s) out[field.key] = s.slice(0, 300); // validated on submit, kept as typed in drafts
        break;
      }
      case "choice":
        if (typeof v === "string" && field.options?.some((o) => o.key === v)) out[field.key] = v;
        break;
      case "multi":
        if (Array.isArray(v)) {
          const keys = [...new Set(v.filter((x): x is string => typeof x === "string" && !!field.options?.some((o) => o.key === x)))].slice(0, field.max ?? 10);
          if (keys.length) out[field.key] = keys;
        }
        break;
      case "number": {
        const n = typeof v === "number" ? v : Number(v);
        if (Number.isInteger(n) && n >= 1 && n <= (field.max ?? 1000)) out[field.key] = n;
        break;
      }
      case "consent":
        if (v === true) out[field.key] = true;
        break;
    }
  }
  return out;
}

export type StepErrors = Record<string, string>; // field key -> message

export function stepErrors(step: Step, a: Answers): StepErrors {
  const errors: StepErrors = {};
  for (const f of step.fields) {
    const v = a[f.key];
    const empty = v === undefined || (Array.isArray(v) && v.length === 0);
    if (f.required && empty) errors[f.key] = f.type === "consent" ? "Please agree to continue." : f.type === "multi" ? "Choose at least one." : "This one's needed.";
    else if (f.type === "url" && typeof v === "string" && !safeUrl(v)) errors[f.key] = "Use a full https:// web address.";
    else if (f.key === "offering" && typeof v === "string" && v.length < 20) errors[f.key] = "Add a little more: at least 20 characters.";
  }
  return errors;
}

export type SubmitCheck = { ok: true; answers: Answers } | { ok: false; stepId: string; errors: StepErrors };

/** Full validation for submission: every visible step must pass. Hidden branches are dropped. */
export function validateForSubmit(raw: unknown): SubmitCheck {
  const a = cleanAnswers(raw);
  const steps = visibleSteps(a);
  for (const step of steps) {
    const errors = stepErrors(step, a);
    if (Object.keys(errors).length) return { ok: false, stepId: step.id, errors };
  }
  const visibleKeys = new Set(steps.flatMap((s) => s.fields.map((f) => f.key)));
  const kept: Answers = {};
  for (const [k, v] of Object.entries(a)) if (visibleKeys.has(k)) kept[k] = k === "websiteUrl" ? (safeUrl(String(v)) as string) : v;
  return { ok: true, answers: kept };
}

// ------------------------------------------------------------- readiness

export type Readiness = "needs_clarity" | "ready_for_guidance" | "introduction_ready";

export interface ReadinessCheck {
  key: "offering" | "icp" | "ask" | "shareable" | "etiquette";
  label: string;
  met: boolean;
  fix: string;
}

const INTRO_HELP = new Set(["buyer_intro", "connector_intro", "partner"]);
const VAGUE_ROLES = /^(anyone|everyone|all|sme|smes|businesses|companies|people|customers|users)$/i;

/** A checklist with reasons, not a score. Payment never affects it. */
export function assessReadiness(a: Answers): { readiness: Readiness; checks: ReadinessCheck[]; nextStep: string } {
  const text = (k: string) => (typeof a[k] === "string" ? (a[k] as string) : "");
  const list = (k: string) => (Array.isArray(a[k]) ? (a[k] as string[]) : []);
  const role = text("icpRole");
  const helps = list("helpTypes");
  const wantsIntro = helps.some((h) => INTRO_HELP.has(h));

  const checks: ReadinessCheck[] = [
    { key: "offering", label: "Your offering and the problem it solves are clear", met: text("offering").length >= 40, fix: "Describe what you sell and the problem it solves in a sentence or two." },
    { key: "icp", label: "Your ideal customer is specific", met: list("icpIndustries").length > 0 && list("icpIndustries").length <= 3 && role.length >= 4 && !VAGUE_ROLES.test(role) && text("icpGeography").length > 0, fix: "Name up to three industries, the decision-maker's role and where they are." },
    { key: "ask", label: "Your ask is clear", met: Boolean(a.goalKind) && helps.length > 0, fix: "Pick a 30-day goal and the help you want." },
    { key: "shareable", label: "There's something to show", met: Boolean(a.websiteUrl) || a.svcCaseStudy === "yes" || a.b2bDemoReady === "yes", fix: "Add a website, demo or portfolio link, or note that a demo or case study is ready." },
    { key: "etiquette", label: "You've agreed to introduction etiquette", met: a.etiquette === true, fix: "Agree to one clear ask per introduction and no cold pitching." },
  ];

  const core = checks.filter((c) => c.key === "offering" || c.key === "icp" || c.key === "ask");
  if (core.some((c) => !c.met)) {
    return { readiness: "needs_clarity", checks, nextStep: "Sharpen your offering and ideal customer first. A Hot Seat or mentor can help you narrow it down." };
  }
  const discoveryFirst = a.customerStage === "none" || a.customerStage === "not_sure" || a.blocker === "unclear_audience";
  if (!wantsIntro || discoveryFirst || checks.some((c) => !c.met) || a.allowSuggest !== true) {
    return {
      readiness: "ready_for_guidance",
      checks,
      nextStep: discoveryFirst
        ? "Start with customer discovery: a few interviews will make any introduction far more useful. Join a sales clinic or First Customers Lab."
        : "You're ready for practical guidance. A sales clinic or mentor session is the best next step.",
    };
  }
  return { readiness: "introduction_ready", checks, nextStep: "You can ask for an opt-in introduction. An operator will review your case and suggest people who've agreed to help." };
}

export const READINESS_LABEL: Record<Readiness, string> = {
  needs_clarity: "Needs a little more clarity",
  ready_for_guidance: "Ready for guidance",
  introduction_ready: "Ready to request introductions",
};

// ------------------------------------------------------------- brief

const labelOf = (opt: Options, key: unknown) => opt.find((o) => o.key === key)?.label ?? "";

export interface GrowthBrief {
  offering: string;
  model: string;
  customer: string;
  stage: string;
  obstacle: string;
  goal: string;
  support: string[];
  link: string | null;
}

export function buildBrief(a: Answers): GrowthBrief {
  const industries = (Array.isArray(a.icpIndustries) ? a.icpIndustries : []).map((k) => labelOf(INDUSTRIES, k)).filter(Boolean);
  const size = labelOf(COMPANY_SIZES, a.icpCompanySize);
  const customer = [a.icpRole, industries.length ? `in ${industries.join(", ")}` : "", size && size !== "Mixed" ? `(${size})` : "", a.icpGeography ? `· ${a.icpGeography}` : ""].filter(Boolean).join(" ");
  const target = typeof a.goalTarget === "number" ? `${a.goalTarget} ` : "";
  return {
    offering: typeof a.offering === "string" ? a.offering : "",
    model: labelOf(BUSINESS_MODELS, a.businessModel),
    customer,
    stage: labelOf(CUSTOMER_STAGES, a.customerStage),
    obstacle: labelOf(BLOCKERS, a.blocker),
    goal: `${target}${labelOf(GOALS, a.goalKind).toLowerCase()}`.trim(),
    support: (Array.isArray(a.helpTypes) ? a.helpTypes : []).map((k) => labelOf(HELP_TYPES, k)).filter(Boolean),
    link: typeof a.websiteUrl === "string" ? a.websiteUrl : null,
  };
}

export function fieldLabel(key: string): string {
  return FIELD_BY_KEY.get(key)?.label ?? key;
}
