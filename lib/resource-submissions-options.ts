// Resource submission forms (news suggestions, blog pitches, speaker nominations,
// investor-readiness requests). Pure validation shared by the server action and tests.

export const SUBMISSION_KINDS = ["news", "blog", "speaker", "investor"] as const;
export type SubmissionKind = (typeof SUBMISSION_KINDS)[number];

export interface SubmissionCopy {
  formTitle: string;
  submitLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  detailsLabel: string;
  detailsPlaceholder: string;
  linkLabel: string;
  linkPlaceholder: string;
  thanksTitle: string;
  thanksBody: string;
}

export const SUBMISSION_COPY: Record<SubmissionKind, SubmissionCopy> = {
  news: {
    formTitle: "Suggest a story worth tracking",
    submitLabel: "Suggest this story",
    titleLabel: "What's the story?",
    titlePlaceholder: "e.g. New Karnataka scheme for early-stage hardware startups",
    detailsLabel: "Why does it matter to founders?",
    detailsPlaceholder: "What happened, who it affects, and why founders in the Circle should know about it.",
    linkLabel: "Original source (recommended)",
    linkPlaceholder: "https://… official announcement or credible report",
    thanksTitle: "Thanks — your suggestion is with the editors.",
    thanksBody: "They'll check the source and decide whether it's worth explaining for members. Nothing is published without review.",
  },
  blog: {
    formTitle: "Pitch a story",
    submitLabel: "Send my pitch",
    titleLabel: "Working title",
    titlePlaceholder: "e.g. How we found our first ten paying customers",
    detailsLabel: "The challenge, the decision, the outcome",
    detailsPlaceholder: "What were you facing, what did you decide, what happened — and what would you do differently?",
    linkLabel: "Anything we should read first (optional)",
    linkPlaceholder: "https://… a draft, notes or your company site",
    thanksTitle: "Thanks — your pitch is in.",
    thanksBody: "An editor will read it and get in touch to shape the piece with you. You'll always be credited as the author.",
  },
  speaker: {
    formTitle: "Nominate a speaker",
    submitLabel: "Send nomination",
    titleLabel: "Who, and what could they talk about?",
    titlePlaceholder: "e.g. Priya Rao — pricing a B2B product for Indian SMEs",
    detailsLabel: "Why would founders learn from them?",
    detailsPlaceholder: "Their experience with this topic, and the kind of session that would suit them best. You can nominate yourself.",
    linkLabel: "Their profile or work (optional)",
    linkPlaceholder: "https://… LinkedIn, company site or a talk",
    thanksTitle: "Thanks — your nomination is in.",
    thanksBody: "Organizers will review it. Nobody is announced as a speaker until they've agreed to the session.",
  },
  investor: {
    formTitle: "Ask for readiness support",
    submitLabel: "Request support",
    titleLabel: "What do you need help with?",
    titlePlaceholder: "e.g. Feedback on our seed pitch before we start investor meetings",
    detailsLabel: "Where is the company today?",
    detailsPlaceholder: "Your stage, traction so far, how much you're thinking of raising and why. No confidential numbers needed.",
    linkLabel: "Company website (optional)",
    linkPlaceholder: "https://your-company.com",
    thanksTitle: "Thanks — your request is with the organizers.",
    thanksBody: "They'll review where you are and suggest a next step, such as pitch feedback or a Hot Seat. No funding or meetings are promised.",
  },
};

export const SUBMISSION_LIMITS = {
  title: { min: 4, max: 160 },
  details: { min: 40, max: 1500 },
  linkMax: 500,
  maxOpenPerKind: 3,
} as const;

export interface SubmissionInput {
  kind: SubmissionKind;
  title: string;
  details: string;
  linkUrl: string | null;
}

export type SubmissionErrors = Partial<Record<"kind" | "title" | "details" | "linkUrl" | "consent", string>>;
export type SubmissionValidation = { ok: true; data: SubmissionInput } | { ok: false; errors: SubmissionErrors };

const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const clean = (value: unknown): string => (typeof value === "string" ? value.replace(CONTROL_CHARS, "").trim() : "");

export function isSubmissionKind(value: string): value is SubmissionKind {
  return (SUBMISSION_KINDS as readonly string[]).includes(value);
}

/** Optional link: http(s) only, no credentials, length-capped. */
export function normalizeSubmissionLink(value: string): string | null | "invalid" {
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || !url.hostname.includes(".")) return "invalid";
    const normalized = url.toString();
    return normalized.length > SUBMISSION_LIMITS.linkMax ? "invalid" : normalized;
  } catch {
    return "invalid";
  }
}

export function validateSubmission(raw: Record<string, unknown>): SubmissionValidation {
  const errors: SubmissionErrors = {};

  const kind = clean(raw.kind);
  if (!isSubmissionKind(kind)) errors.kind = "Something went wrong with this form. Please reload the page.";

  const title = clean(raw.title);
  if (title.length < SUBMISSION_LIMITS.title.min) errors.title = `Please add a little more (at least ${SUBMISSION_LIMITS.title.min} characters).`;
  else if (title.length > SUBMISSION_LIMITS.title.max) errors.title = `Keep this under ${SUBMISSION_LIMITS.title.max} characters.`;

  const details = clean(raw.details);
  if (details.length < SUBMISSION_LIMITS.details.min) errors.details = `A few more details help (at least ${SUBMISSION_LIMITS.details.min} characters).`;
  else if (details.length > SUBMISSION_LIMITS.details.max) errors.details = `Keep this under ${SUBMISSION_LIMITS.details.max} characters.`;

  const link = normalizeSubmissionLink(clean(raw.linkUrl));
  if (link === "invalid") errors.linkUrl = "Use a full web address, like https://example.com/page";

  if (clean(raw.consent) !== "yes") errors.consent = "Please confirm organizers may contact you about this.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { kind: kind as SubmissionKind, title, details, linkUrl: link === "invalid" ? null : link } };
}
