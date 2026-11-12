"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, Clock3, Send } from "lucide-react";
import { submitResourceSubmission, type SubmissionFormState } from "@/app/resources/actions";
import { SUBMISSION_COPY, SUBMISSION_LIMITS, validateSubmission, type SubmissionCopy, type SubmissionKind } from "@/lib/resource-submissions-options";
import { toRawValues, type StepAnswers, type StepField } from "@/lib/step-form";
import StepForm from "@/components/step-form/StepForm";
import { useActionStepForm } from "@/components/step-form/useActionStepForm";

const INITIAL: SubmissionFormState = { status: "idle" };

function fieldsFor(copy: SubmissionCopy): StepField[] {
  return [
    { key: "title", type: "text", label: copy.titleLabel, placeholder: copy.titlePlaceholder, required: true, min: SUBMISSION_LIMITS.title.min, max: SUBMISSION_LIMITS.title.max },
    { key: "details", type: "textarea", label: copy.detailsLabel, placeholder: copy.detailsPlaceholder, hint: `${SUBMISSION_LIMITS.details.min}–${SUBMISSION_LIMITS.details.max} characters.`, required: true, min: SUBMISSION_LIMITS.details.min, max: SUBMISSION_LIMITS.details.max },
    { key: "linkUrl", type: "url", label: copy.linkLabel, placeholder: copy.linkPlaceholder, max: SUBMISSION_LIMITS.linkMax },
    { key: "consent", type: "consent", label: "Circle organizers may contact me about this. Nothing is published, and no introduction is made, without my agreement.", required: true },
  ];
}

/** One working form for every Resources page; `kind` decides the wording and where it's filed. */
export default function ResourceSubmissionForm({ kind }: { kind: SubmissionKind }) {
  const copy = SUBMISSION_COPY[kind];
  const { state, pending, answers, onAnswer, submit } = useActionStepForm(submitResourceSubmission, INITIAL, { kind });
  const fields = fieldsFor(copy);
  const check = (field: StepField, a: StepAnswers) => {
    const result = validateSubmission({ ...toRawValues(a), kind });
    return result.ok ? undefined : result.errors[field.key as keyof typeof result.errors];
  };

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
    <div className="submission-step-form">
      <h3 className="submission-title">{copy.formTitle}</h3>
      <StepForm
        id={`submit-${kind}`} fields={fields} answers={answers} onAnswer={onAnswer} onComplete={submit}
        validate={check} errors={state.errors} pending={pending}
        submitLabel={copy.submitLabel} submitIcon={<Send size={16} aria-hidden="true" />}
        banner={state.status === "error" && state.message
          ? <div className="form-banner" role="alert"><CircleAlert size={18} aria-hidden="true" />{state.message}{state.errors?.kind ? ` ${state.errors.kind}` : ""}</div>
          : null}
        footer={<p className="form-subtitle form-footnote">Only Circle organizers see this. <Link href="/privacy" className="inline-link">How we handle your data</Link></p>}
      />
    </div>
  );
}
