"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, Clock3, Send } from "lucide-react";
import { submitMentorApplication, submitMentorshipRequest, type FormState } from "@/app/mentorship/actions";
import {
  AVAILABILITY, COMPANY_STAGES, EXPERTISE, LIMITS, MENTOR_FORMATS, REQUEST_FORMATS,
  validateMentorApplication, validateMentorshipRequest, type RawForm,
} from "@/lib/mentorship-options";
import { toRawValues, type StepAnswers, type StepField, type StepOption } from "@/lib/step-form";
import StepForm from "@/components/step-form/StepForm";
import { useActionStepForm } from "@/components/step-form/useActionStepForm";

const INITIAL: FormState = { status: "idle" };

const opts = (list: readonly { key: string; label: string }[]): StepOption[] => list.map(({ key, label }) => ({ key, label }));

const APPLICATION_FIELDS: StepField[] = [
  { key: "expertise", type: "multi", label: "What can you help founders with?", hint: `Choose up to ${LIMITS.maxExpertise}: your strongest areas.`, options: opts(EXPERTISE), required: true, max: LIMITS.maxExpertise },
  { key: "jobTitle", type: "text", label: "What's your current role?", placeholder: "e.g. Co-founder, Acme Labs", required: true, min: LIMITS.jobTitle.min, max: LIMITS.jobTitle.max, autoComplete: "organization-title" },
  { key: "experienceYears", type: "number", label: "How many years of experience do you have?", placeholder: "e.g. 8", required: true, min: LIMITS.experienceYears.min, max: LIMITS.experienceYears.max },
  { key: "linkedinUrl", type: "url", label: "Your LinkedIn profile", hint: "Optional. It helps organizers get to know you.", placeholder: "https://www.linkedin.com/in/your-name", max: 300 },
  { key: "availability", type: "choice", label: "How much time could you give?", options: opts(AVAILABILITY), required: true },
  { key: "formats", type: "multi", label: "How would you like to help?", hint: "Choose any that suit you.", options: opts(MENTOR_FORMATS), required: true },
  { key: "about", type: "textarea", label: "What have you built or learned that founders could benefit from?", hint: `A few sentences about the companies, problems or decisions you know well. ${LIMITS.about.min}–${LIMITS.about.max} characters.`, required: true, min: LIMITS.about.min, max: LIMITS.about.max },
  { key: "promise", type: "consent", label: "I agree to the mentor promises: no selling to founders, keeping conversations confidential, being honest, and respecting founders\u2019 time.", required: true },
];

const REQUEST_FIELDS: StepField[] = [
  { key: "topic", type: "choice", label: "What would you like help with?", options: opts(EXPERTISE), required: true },
  { key: "companyStage", type: "choice", label: "Where is your company right now?", options: opts(COMPANY_STAGES), required: true },
  { key: "challenge", type: "textarea", label: "What are you stuck on?", hint: `Describe the situation, what you've tried, and what a good outcome would look like. ${LIMITS.challenge.min}–${LIMITS.challenge.max} characters. Avoid anything confidential you wouldn\u2019t tell a mentor.`, required: true, min: LIMITS.challenge.min, max: LIMITS.challenge.max },
  { key: "preferredFormat", type: "choice", label: "How would you like to get help?", options: opts(REQUEST_FORMATS), required: true },
  { key: "consent", type: "consent", label: "An organizer may share this description with a possible mentor. My contact details are only shared once I agree to an introduction.", required: true },
];

/** The server validator's message for one field, so each screen gets the same wording the server would use. */
const fieldCheck = (validator: (raw: RawForm) => { ok: boolean; errors?: Partial<Record<string, string>> }) =>
  (field: StepField, answers: StepAnswers) => {
    const result = validator(toRawValues(answers));
    return result.ok ? undefined : result.errors?.[field.key];
  };

const checkApplication = fieldCheck(validateMentorApplication);
const checkRequest = fieldCheck(validateMentorshipRequest);

function FormBanner({ state }: { state: FormState }) {
  if (state.status !== "error" || !state.message) return null;
  return <div className="form-banner" role="alert"><CircleAlert size={18} aria-hidden="true" />{state.message}</div>;
}

export function SubmittedNotice({ title, body }: { title: string; body: string }) {
  return (
    <div className="form-paper submitted-notice" role="status">
      <CircleCheck size={30} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{body}</p>
      <Link href="/member" className="button button-light">Go to your member portal</Link>
    </div>
  );
}

export function AlreadyOpenNotice({ title, body }: { title: string; body: string }) {
  return (
    <div className="form-paper submitted-notice" role="status">
      <Clock3 size={30} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}

function Footnote({ what }: { what: string }) {
  return <p className="form-subtitle form-footnote">Only Circle organizers see your {what}. <Link href="/privacy" className="inline-link">How we handle your data</Link></p>;
}

export function MentorApplicationForm() {
  const { state, pending, answers, onAnswer, submit } = useActionStepForm(submitMentorApplication, INITIAL);

  if (state.status === "success") {
    return <SubmittedNotice title="Thank you — your application is in." body="An organizer will read it and get in touch to talk about how you'd like to help. You don't need to do anything else for now." />;
  }
  if (state.status === "already_open") {
    return <AlreadyOpenNotice title="You've already applied." body="Your mentor application is with the organizers. They'll be in touch once they've reviewed it." />;
  }

  return (
    <StepForm
      id="mentor-apply" fields={APPLICATION_FIELDS} answers={answers} onAnswer={onAnswer} onComplete={submit}
      validate={checkApplication} errors={state.errors} pending={pending}
      submitLabel="Apply to mentor" submitIcon={<Send size={16} aria-hidden="true" />}
      banner={<FormBanner state={state} />} footer={<Footnote what="application" />}
    />
  );
}

export function MentorshipRequestForm() {
  const { state, pending, answers, onAnswer, submit } = useActionStepForm(submitMentorshipRequest, INITIAL);

  if (state.status === "success") {
    return <SubmittedNotice title="Got it — your request is with the organizers." body="They'll read it and look for the right mentor or Hot Seat for you. You'll hear from them before anything is shared." />;
  }
  if (state.status === "already_open") {
    return <AlreadyOpenNotice title="You already have an open request." body="Organizers are working on your current request. Once it's matched or closed, you can ask for help with something new." />;
  }

  return (
    <StepForm
      id="mentor-request" fields={REQUEST_FIELDS} answers={answers} onAnswer={onAnswer} onComplete={submit}
      validate={checkRequest} errors={state.errors} pending={pending}
      submitLabel="Ask for a mentor" submitIcon={<Send size={16} aria-hidden="true" />}
      banner={<FormBanner state={state} />} footer={<Footnote what="request" />}
    />
  );
}
