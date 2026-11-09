// Introduction request lifecycle. The only place that says which status can follow which,
// and who may move it. Server actions call canTransition() before every update. Pure.

export const INTRO_STATUSES = [
  "draft", "submitted", "under_review", "awaiting_recipient", "clarification_requested",
  "accepted", "declined", "expired", "withdrawn", "intro_sent",
  "conversation_scheduled", "conversation_completed", "closed",
] as const;
export type IntroStatus = (typeof INTRO_STATUSES)[number];

export type Actor = "founder" | "recipient" | "operator" | "system";

const T = (from: IntroStatus[], to: IntroStatus, by: Actor[]) => ({ from, to, by });

const TRANSITIONS = [
  T(["submitted"], "under_review", ["operator"]),
  T(["submitted", "under_review"], "awaiting_recipient", ["operator"]),
  T(["clarification_requested"], "awaiting_recipient", ["founder"]), // founder answered the question
  T(["awaiting_recipient"], "clarification_requested", ["recipient"]),
  T(["awaiting_recipient"], "accepted", ["recipient"]),
  T(["awaiting_recipient"], "declined", ["recipient"]),
  T(["awaiting_recipient", "clarification_requested"], "expired", ["system"]),
  T(["submitted", "under_review", "awaiting_recipient", "clarification_requested"], "withdrawn", ["founder"]),
  T(["accepted"], "intro_sent", ["system"]),
  T(["intro_sent"], "conversation_scheduled", ["founder", "recipient"]),
  T(["intro_sent", "conversation_scheduled"], "conversation_completed", ["founder", "recipient"]),
  T(["intro_sent", "conversation_scheduled", "conversation_completed"], "closed", ["founder", "recipient"]),
  // Operators can close anything still open (unsuitable, abuse, duplicate), always with a reason.
  T(["submitted", "under_review", "awaiting_recipient", "clarification_requested", "intro_sent", "conversation_scheduled", "conversation_completed"], "closed", ["operator"]),
];

export function canTransition(from: IntroStatus, to: IntroStatus, by: Actor): boolean {
  return TRANSITIONS.some((t) => t.to === to && t.from.includes(from) && t.by.includes(by));
}

export function allowedNext(from: IntroStatus, by: Actor): IntroStatus[] {
  return TRANSITIONS.filter((t) => t.from.includes(from) && t.by.includes(by)).map((t) => t.to);
}

/** Counted against a founder's limit on open requests. */
export const FOUNDER_OPEN: readonly IntroStatus[] = ["submitted", "under_review", "awaiting_recipient", "clarification_requested"];
/** Waiting on the recipient: counted against their frequency cap, and can expire. */
export const RECIPIENT_PENDING: readonly IntroStatus[] = ["awaiting_recipient", "clarification_requested"];
/** Contact may be shown only in these states, and only once contact_shared_at is set. */
export const CONTACT_VISIBLE: readonly IntroStatus[] = ["intro_sent", "conversation_scheduled", "conversation_completed", "closed"];
export const TERMINAL: readonly IntroStatus[] = ["declined", "expired", "withdrawn", "closed"];

export const STATUS_LABEL: Record<IntroStatus, string> = {
  draft: "Draft", submitted: "Submitted", under_review: "Being reviewed", awaiting_recipient: "Waiting for their reply",
  clarification_requested: "They asked a question", accepted: "Accepted", declined: "Declined", expired: "Expired",
  withdrawn: "Withdrawn", intro_sent: "Introduced", conversation_scheduled: "Conversation scheduled",
  conversation_completed: "Conversation done", closed: "Closed",
};

export const LIMITS = {
  invitationDays: 14,
  founderOpenRequests: 3,
  recipientDefaultMonthlyCap: 2,
  recipientMaxMonthlyCap: 10,
} as const;

export type Purpose = "buyer" | "connector" | "mentor" | "partner";
export const PURPOSES: readonly Purpose[] = ["buyer", "connector", "mentor", "partner"];
export const PURPOSE_LABEL: Record<Purpose, string> = {
  buyer: "Potential buyer", connector: "Connector", mentor: "Go-to-market mentor", partner: "Channel or distribution partner",
};
