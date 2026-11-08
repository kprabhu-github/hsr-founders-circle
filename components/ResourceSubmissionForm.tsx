"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck, Clock3, Send } from "lucide-react";
import { submitResourceSubmission, type SubmissionFormState } from "@/app/resources/actions";
import { SUBMISSION_COPY, SUBMISSION_LIMITS, type SubmissionKind } from "@/lib/resource-submissions-options";

const INITIAL: SubmissionFormState = { status: "idle" };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p className="field-error" id={id}><CircleAlert size={14} aria-hidden="true" />{message}</p>;
}

/** One working form for every Resources page; `kind` decides the wording and where it's filed. */
export default function ResourceSubmissionForm({ kind }: { kind: SubmissionKind }) {
  const copy = SUBMISSION_COPY[kind];
  const [state, formAction, isPending] = useActionState(submitResourceSubmission, INITIAL);
  const v = (name: string) => state.values?.[name] ?? "";
  const err = state.errors ?? {};

  if (state.status === "success") {
    return (
      <div className="form-paper submitted-notice" role="status">
        <CircleCheck size={30} aria-hidden="true" />
        <h3>{copy.thanksTitle}</h3>
        <p>{copy.thanksBody}</p>
        <Link href="/member" className="button button-light">Go to your member portal</Link>
      </div>
    );
  }
  if (state.status === "too_many_open") {
    return (
      <div className="form-paper submitted-notice" role="status">
        <Clock3 size={30} aria-hidden="true" />
        <h3>Thanks for being so keen.</h3>
        <p>{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="form-paper mentor-form" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <h3 className="submission-title">{copy.formTitle}</h3>
      {state.status === "error" && state.message && (
        <div className="form-banner" role="alert"><CircleAlert size={18} aria-hidden="true" />{state.message}</div>
      )}

      <label className="form-field">
        {copy.titleLabel}
        <input name="title" defaultValue={v("title")} placeholder={copy.titlePlaceholder} maxLength={SUBMISSION_LIMITS.title.max}
          aria-invalid={Boolean(err.title)} aria-describedby={err.title ? `${kind}-title-error` : undefined} />
        <FieldError id={`${kind}-title-error`} message={err.title} />
      </label>

      <label className="form-field">
        {copy.detailsLabel}
        <textarea name="details" rows={5} defaultValue={v("details")} placeholder={copy.detailsPlaceholder} maxLength={SUBMISSION_LIMITS.details.max}
          aria-invalid={Boolean(err.details)} aria-describedby={err.details ? `${kind}-details-error` : `${kind}-details-hint`} />
        <small id={`${kind}-details-hint`} className="field-hint">{SUBMISSION_LIMITS.details.min}–{SUBMISSION_LIMITS.details.max} characters.</small>
        <FieldError id={`${kind}-details-error`} message={err.details} />
      </label>

      <label className="form-field">
        {copy.linkLabel}
        <input name="linkUrl" type="url" inputMode="url" defaultValue={v("linkUrl")} placeholder={copy.linkPlaceholder} maxLength={SUBMISSION_LIMITS.linkMax}
          aria-invalid={Boolean(err.linkUrl)} aria-describedby={err.linkUrl ? `${kind}-link-error` : undefined} />
        <FieldError id={`${kind}-link-error`} message={err.linkUrl} />
      </label>

      <label className="consent-check">
        <input type="checkbox" name="consent" value="yes" defaultChecked={v("consent") === "yes"} aria-describedby={err.consent ? `${kind}-consent-error` : undefined} />
        <span>Circle organizers may contact me about this. Nothing is published, and no introduction is made, without my agreement.</span>
      </label>
      <FieldError id={`${kind}-consent-error`} message={err.consent} />
      {err.kind && <FieldError id={`${kind}-kind-error`} message={err.kind} />}

      <button type="submit" className="button button-red form-submit" disabled={isPending} aria-busy={isPending}>
        <Send size={16} aria-hidden="true" /> {isPending ? "Sending…" : copy.submitLabel}
      </button>
      <p className="form-subtitle form-footnote">Only Circle organizers see this. <Link href="/privacy" className="inline-link">How we handle your data</Link></p>
    </form>
  );
}
