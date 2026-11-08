"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck, Clock3, Send } from "lucide-react";
import { submitMentorApplication, submitMentorshipRequest, type FormState } from "@/app/mentorship/actions";
import {
  AVAILABILITY, COMPANY_STAGES, EXPERTISE, LIMITS, MENTOR_FORMATS, REQUEST_FORMATS,
} from "@/lib/mentorship-options";

const INITIAL: FormState = { status: "idle" };

type Option = { key: string; label: string };

function value(state: FormState, name: string): string {
  const v = state.values?.[name];
  return Array.isArray(v) ? v[0] ?? "" : v ?? "";
}
function values(state: FormState, name: string): string[] {
  const v = state.values?.[name];
  return Array.isArray(v) ? v : v ? [v] : [];
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p className="field-error" id={id}><CircleAlert size={14} aria-hidden="true" />{message}</p>;
}

function CheckboxGroup({ name, legend, hint, options, state }: { name: string; legend: string; hint?: string; options: readonly Option[]; state: FormState }) {
  const error = state.errors?.[name];
  const selected = values(state, name);
  return (
    <fieldset className="choice-group" aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined}>
      <legend>{legend}{hint && <small>{hint}</small>}</legend>
      <div className="choice-grid">
        {options.map((o) => (
          <label key={o.key} className="choice">
            <input type="checkbox" name={name} value={o.key} defaultChecked={selected.includes(o.key)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <FieldError id={`${name}-error`} message={error} />
    </fieldset>
  );
}

function RadioGroup({ name, legend, options, state }: { name: string; legend: string; options: readonly Option[]; state: FormState }) {
  const error = state.errors?.[name];
  const selected = value(state, name);
  return (
    <fieldset className="choice-group" aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined}>
      <legend>{legend}</legend>
      <div className="choice-grid">
        {options.map((o) => (
          <label key={o.key} className="choice">
            <input type="radio" name={name} value={o.key} defaultChecked={selected === o.key} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      <FieldError id={`${name}-error`} message={error} />
    </fieldset>
  );
}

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

export function MentorApplicationForm() {
  const [state, formAction, isPending] = useActionState(submitMentorApplication, INITIAL);

  if (state.status === "success") {
    return <SubmittedNotice title="Thank you — your application is in." body="An organizer will read it and get in touch to talk about how you'd like to help. You don't need to do anything else for now." />;
  }
  if (state.status === "already_open") {
    return <AlreadyOpenNotice title="You've already applied." body="Your mentor application is with the organizers. They'll be in touch once they've reviewed it." />;
  }

  return (
    <form action={formAction} className="form-paper mentor-form" noValidate>
      <FormBanner state={state} />
      <CheckboxGroup name="expertise" legend="What can you help founders with?" hint={`Choose up to ${LIMITS.maxExpertise} — your strongest areas.`} options={EXPERTISE} state={state} />

      <div className="form-row-2">
        <label className="form-field">
          Your current role
          <input name="jobTitle" defaultValue={value(state, "jobTitle")} placeholder="e.g. Co-founder, Acme Labs" maxLength={LIMITS.jobTitle.max} autoComplete="organization-title"
            aria-invalid={Boolean(state.errors?.jobTitle)} aria-describedby={state.errors?.jobTitle ? "jobTitle-error" : undefined} />
          <FieldError id="jobTitle-error" message={state.errors?.jobTitle} />
        </label>
        <label className="form-field">
          Years of experience
          <input name="experienceYears" inputMode="numeric" defaultValue={value(state, "experienceYears")} placeholder="e.g. 8" maxLength={2}
            aria-invalid={Boolean(state.errors?.experienceYears)} aria-describedby={state.errors?.experienceYears ? "experienceYears-error" : undefined} />
          <FieldError id="experienceYears-error" message={state.errors?.experienceYears} />
        </label>
      </div>

      <label className="form-field">
        LinkedIn profile <small>(optional, helps organizers get to know you)</small>
        <input name="linkedinUrl" type="url" defaultValue={value(state, "linkedinUrl")} placeholder="https://www.linkedin.com/in/your-name" maxLength={300}
          aria-invalid={Boolean(state.errors?.linkedinUrl)} aria-describedby={state.errors?.linkedinUrl ? "linkedinUrl-error" : undefined} />
        <FieldError id="linkedinUrl-error" message={state.errors?.linkedinUrl} />
      </label>

      <RadioGroup name="availability" legend="How much time could you give?" options={AVAILABILITY} state={state} />
      <CheckboxGroup name="formats" legend="How would you like to help?" hint="Choose any that suit you." options={MENTOR_FORMATS} state={state} />

      <label className="form-field">
        What have you built or learned that founders could benefit from?
        <textarea name="about" rows={5} defaultValue={value(state, "about")} maxLength={LIMITS.about.max}
          placeholder="A few sentences about your experience — the companies, problems or decisions you know well."
          aria-invalid={Boolean(state.errors?.about)} aria-describedby={state.errors?.about ? "about-error" : "about-hint"} />
        <small id="about-hint" className="field-hint">{LIMITS.about.min}–{LIMITS.about.max} characters.</small>
        <FieldError id="about-error" message={state.errors?.about} />
      </label>

      <label className="consent-check">
        <input type="checkbox" name="promise" value="yes" defaultChecked={value(state, "promise") === "yes"} aria-describedby={state.errors?.promise ? "promise-error" : undefined} />
        <span>I agree to the mentor promises: no selling to founders, keeping conversations confidential, being honest, and respecting founders&rsquo; time.</span>
      </label>
      <FieldError id="promise-error" message={state.errors?.promise} />

      <button type="submit" className="button button-red form-submit" disabled={isPending} aria-busy={isPending}>
        <Send size={16} aria-hidden="true" /> {isPending ? "Sending…" : "Apply to mentor"}
      </button>
      <p className="form-subtitle form-footnote">Only Circle organizers see your application. <Link href="/privacy" className="inline-link">How we handle your data</Link></p>
    </form>
  );
}

export function MentorshipRequestForm() {
  const [state, formAction, isPending] = useActionState(submitMentorshipRequest, INITIAL);

  if (state.status === "success") {
    return <SubmittedNotice title="Got it — your request is with the organizers." body="They'll read it and look for the right mentor or Hot Seat for you. You'll hear from them before anything is shared." />;
  }
  if (state.status === "already_open") {
    return <AlreadyOpenNotice title="You already have an open request." body="Organizers are working on your current request. Once it's matched or closed, you can ask for help with something new." />;
  }

  return (
    <form action={formAction} className="form-paper mentor-form" noValidate>
      <FormBanner state={state} />
      <RadioGroup name="topic" legend="What would you like help with?" options={EXPERTISE} state={state} />
      <RadioGroup name="companyStage" legend="Where is your company right now?" options={COMPANY_STAGES} state={state} />

      <label className="form-field">
        What are you stuck on?
        <textarea name="challenge" rows={5} defaultValue={value(state, "challenge")} maxLength={LIMITS.challenge.max}
          placeholder="Describe the situation, what you've tried, and what a good outcome would look like."
          aria-invalid={Boolean(state.errors?.challenge)} aria-describedby={state.errors?.challenge ? "challenge-error" : "challenge-hint"} />
        <small id="challenge-hint" className="field-hint">{LIMITS.challenge.min}–{LIMITS.challenge.max} characters. Avoid sharing anything confidential you wouldn&rsquo;t tell a mentor.</small>
        <FieldError id="challenge-error" message={state.errors?.challenge} />
      </label>

      <RadioGroup name="preferredFormat" legend="How would you like to get help?" options={REQUEST_FORMATS} state={state} />

      <label className="consent-check">
        <input type="checkbox" name="consent" value="yes" defaultChecked={value(state, "consent") === "yes"} aria-describedby={state.errors?.consent ? "consent-error" : undefined} />
        <span>An organizer may share this description with a possible mentor. My contact details are only shared once I agree to an introduction.</span>
      </label>
      <FieldError id="consent-error" message={state.errors?.consent} />

      <button type="submit" className="button button-red form-submit" disabled={isPending} aria-busy={isPending}>
        <Send size={16} aria-hidden="true" /> {isPending ? "Sending…" : "Ask for a mentor"}
      </button>
      <p className="form-subtitle form-footnote">Only Circle organizers see your request. <Link href="/privacy" className="inline-link">How we handle your data</Link></p>
    </form>
  );
}
