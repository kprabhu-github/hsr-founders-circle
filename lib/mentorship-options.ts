// Mentorship form options and validation. Pure functions (no database), shared by the
// server actions and the tests. Keys are what's stored in MySQL; labels are what people see.

export const EXPERTISE = [
  { key: "fundraising", label: "Fundraising & investors" },
  { key: "sales", label: "Sales & first customers" },
  { key: "marketing", label: "Marketing & brand" },
  { key: "product", label: "Product" },
  { key: "tech", label: "Technology & engineering" },
  { key: "hiring", label: "Hiring & team" },
  { key: "finance", label: "Finance & unit economics" },
  { key: "legal", label: "Legal & compliance" },
  { key: "operations", label: "Operations & supply chain" },
  { key: "government", label: "Government schemes & policy" },
] as const;

export const AVAILABILITY = [
  { key: "1h_month", label: "About 1 hour a month" },
  { key: "2_4h_month", label: "2–4 hours a month" },
  { key: "4h_plus_month", label: "More than 4 hours a month" },
] as const;

export const MENTOR_FORMATS = [
  { key: "one_to_one", label: "1:1 conversations" },
  { key: "hot_seat", label: "Founder Hot Seats" },
  { key: "sessions", label: "Practical sessions or workshops" },
  { key: "written", label: "Answering questions in writing" },
] as const;

export const COMPANY_STAGES = [
  { key: "idea", label: "Idea or just starting" },
  { key: "building", label: "Building the first version" },
  { key: "early_revenue", label: "Early customers or revenue" },
  { key: "growth", label: "Growing the team and revenue" },
] as const;

export const REQUEST_FORMATS = [
  { key: "one_to_one", label: "A 1:1 conversation with a mentor" },
  { key: "hot_seat", label: "Bringing it to a Founder Hot Seat" },
  { key: "either", label: "Either is fine" },
] as const;

export const LIMITS = {
  maxExpertise: 4,
  jobTitle: { min: 2, max: 160 },
  experienceYears: { min: 1, max: 60 },
  about: { min: 40, max: 1200 },
  challenge: { min: 30, max: 1500 },
} as const;

type Key<T extends readonly { key: string }[]> = T[number]["key"];

export interface MentorApplicationInput {
  expertise: Key<typeof EXPERTISE>[];
  experienceYears: number;
  jobTitle: string;
  linkedinUrl: string | null;
  availability: Key<typeof AVAILABILITY>;
  formats: Key<typeof MENTOR_FORMATS>[];
  about: string;
}

export interface MentorshipRequestInput {
  topic: Key<typeof EXPERTISE>;
  companyStage: Key<typeof COMPANY_STAGES>;
  challenge: string;
  preferredFormat: Key<typeof REQUEST_FORMATS>;
}

export type FieldErrors = Partial<Record<string, string>>;
export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

/** Raw form values: single fields are strings, checkbox groups are string arrays. */
export type RawForm = Record<string, string | string[] | undefined>;

const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

function text(raw: RawForm, name: string): string {
  const value = raw[name];
  const single = Array.isArray(value) ? value[0] ?? "" : value ?? "";
  return single.replace(CONTROL_CHARS, "").trim();
}

function list(raw: RawForm, name: string): string[] {
  const value = raw[name];
  const values = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(values.map((v) => v.trim()).filter(Boolean))];
}

function isKey<T extends readonly { key: string }[]>(options: T, value: string): value is Key<T> {
  return options.some((o) => o.key === value);
}

function lengthError(label: string, value: string, min: number, max: number): string | undefined {
  if (value.length < min) return `${label} needs at least ${min} characters.`;
  if (value.length > max) return `${label} can be at most ${max} characters.`;
  return undefined;
}

/** Accepts only https LinkedIn profile or company URLs. */
export function normalizeLinkedinUrl(value: string): string | null | "invalid" {
  if (!value) return null;
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    const isLinkedin = url.hostname === "linkedin.com" || url.hostname.endsWith(".linkedin.com");
    if (url.protocol !== "https:" || !isLinkedin || url.pathname.length < 4) return "invalid";
    return `https://${url.hostname}${url.pathname}`.slice(0, 300);
  } catch {
    return "invalid";
  }
}

export function validateMentorApplication(raw: RawForm): ValidationResult<MentorApplicationInput> {
  const errors: FieldErrors = {};

  const expertise = list(raw, "expertise");
  if (expertise.length === 0) errors.expertise = "Choose at least one area you can help with.";
  else if (expertise.length > LIMITS.maxExpertise) errors.expertise = `Choose up to ${LIMITS.maxExpertise} areas — the ones you're strongest in.`;
  else if (!expertise.every((e) => isKey(EXPERTISE, e))) errors.expertise = "Please choose from the listed areas.";

  const yearsText = text(raw, "experienceYears");
  const experienceYears = Number(yearsText);
  if (!/^\d{1,2}$/.test(yearsText) || experienceYears < LIMITS.experienceYears.min || experienceYears > LIMITS.experienceYears.max) {
    errors.experienceYears = `Enter your years of experience as a number between ${LIMITS.experienceYears.min} and ${LIMITS.experienceYears.max}.`;
  }

  const jobTitle = text(raw, "jobTitle");
  const jobTitleError = lengthError("Your current role", jobTitle, LIMITS.jobTitle.min, LIMITS.jobTitle.max);
  if (jobTitleError) errors.jobTitle = jobTitleError;

  const linkedin = normalizeLinkedinUrl(text(raw, "linkedinUrl"));
  if (linkedin === "invalid") errors.linkedinUrl = "Use a LinkedIn link, like https://www.linkedin.com/in/your-name";

  const availability = text(raw, "availability");
  if (!isKey(AVAILABILITY, availability)) errors.availability = "Choose how much time you can give.";

  const formats = list(raw, "formats");
  if (formats.length === 0) errors.formats = "Choose at least one way you'd like to help.";
  else if (!formats.every((f) => isKey(MENTOR_FORMATS, f))) errors.formats = "Please choose from the listed formats.";

  const about = text(raw, "about");
  const aboutError = lengthError("This", about, LIMITS.about.min, LIMITS.about.max);
  if (aboutError) errors.about = aboutError;

  if (text(raw, "promise") !== "yes") errors.promise = "Please agree to the mentor promises to apply.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: {
      expertise: expertise as MentorApplicationInput["expertise"],
      experienceYears,
      jobTitle,
      linkedinUrl: linkedin === "invalid" ? null : linkedin,
      availability: availability as MentorApplicationInput["availability"],
      formats: formats as MentorApplicationInput["formats"],
      about,
    },
  };
}

export function validateMentorshipRequest(raw: RawForm): ValidationResult<MentorshipRequestInput> {
  const errors: FieldErrors = {};

  const topic = text(raw, "topic");
  if (!isKey(EXPERTISE, topic)) errors.topic = "Choose what you'd like help with.";

  const companyStage = text(raw, "companyStage");
  if (!isKey(COMPANY_STAGES, companyStage)) errors.companyStage = "Choose your company's stage.";

  const challenge = text(raw, "challenge");
  const challengeError = lengthError("Your description", challenge, LIMITS.challenge.min, LIMITS.challenge.max);
  if (challengeError) errors.challenge = challengeError;

  const preferredFormat = text(raw, "preferredFormat");
  if (!isKey(REQUEST_FORMATS, preferredFormat)) errors.preferredFormat = "Choose how you'd like to get help.";

  if (text(raw, "consent") !== "yes") errors.consent = "Please confirm an organizer may share this with a possible mentor.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: {
      topic: topic as MentorshipRequestInput["topic"],
      companyStage: companyStage as MentorshipRequestInput["companyStage"],
      challenge,
      preferredFormat: preferredFormat as MentorshipRequestInput["preferredFormat"],
    },
  };
}

export function labelFor(options: readonly { key: string; label: string }[], key: string): string {
  return options.find((o) => o.key === key)?.label ?? key;
}
