"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, CloudOff, Loader2, Pencil, Send } from "lucide-react";
import { cleanAnswers, stepErrors, visibleSteps, type Answers, type Field, type Step, type StepErrors } from "@/lib/circle-connect/assessment";
import { withAnswer, type StepField, type StepValue } from "@/lib/step-form";
import StepForm from "@/components/step-form/StepForm";
import { saveDraftAction, submitAssessmentAction } from "@/app/member/customer-growth/actions";

const AUTOSAVE_MS = 1200;
const BACKUP_KEY = "blr-founders:cc-intake-backup";

type SaveState = "idle" | "saving" | "saved" | "offline";

function backup(answers: Answers) {
  try { window.localStorage.setItem(BACKUP_KEY, JSON.stringify(answers)); } catch { /* storage blocked: the server copy is the record */ }
  window.dispatchEvent(new Event(BACKUP_KEY));
}
function clearBackup() {
  try { window.localStorage.removeItem(BACKUP_KEY); } catch { /* ignore */ }
  window.dispatchEvent(new Event(BACKUP_KEY));
}
function readBackup(): string | null {
  try { return window.localStorage.getItem(BACKUP_KEY); } catch { return null; }
}
function parseBackup(text: string): unknown {
  try { return JSON.parse(text); } catch { return {}; }
}
function onBackupChange(cb: () => void) {
  window.addEventListener(BACKUP_KEY, cb);
  return () => window.removeEventListener(BACKUP_KEY, cb);
}

function ReviewList({ steps, answers, onEdit }: { steps: Step[]; answers: Answers; onEdit: (key: string) => void }) {
  const show = (f: Field) => {
    const v = answers[f.key];
    if (v === undefined) return <em>Not answered</em>;
    if (f.type === "consent") return v === true ? "Agreed" : "No";
    if (f.type === "choice") return f.options?.find((o) => o.key === v)?.label ?? String(v);
    if (f.type === "multi") return (v as string[]).map((k) => f.options?.find((o) => o.key === k)?.label ?? k).join(", ");
    return String(v);
  };
  return (
    <ol className="cc-review">
      {steps.map((s) => (
        <li key={s.id}>
          <div className="cc-review-head"><h3>{s.title}</h3><button type="button" className="text-button" onClick={() => onEdit(s.fields[0].key)}><Pencil size={14} aria-hidden="true" />Edit</button></div>
          <dl>{s.fields.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{show(f)}</dd></div>)}</dl>
        </li>
      ))}
    </ol>
  );
}

/** Each assessment step becomes a run of one-question screens, labelled with the step's title. */
function toStepFields(steps: Step[]): StepField[] {
  return steps.flatMap((step) =>
    step.fields.map((f, i) => ({
      ...f,
      section: step.title,
      hint: i === 0 && step.hint ? [step.hint, f.hint].filter(Boolean).join(" ") : f.hint,
    })),
  );
}

export default function IntakeWizard({ initialAnswers, resubmitting }: { initialAnswers: Answers; resubmitting: boolean }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [serverErrors, setServerErrors] = useState<StepErrors | undefined>(undefined);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [submitError, setSubmitError] = useState("");
  const [submitting, startSubmit] = useTransition();
  const savedOnDevice = useSyncExternalStore(onBackupChange, readBackup, () => null);
  const dirty = useRef(false);

  const steps = visibleSteps(answers);
  const fields = toStepFields(steps);

  // Autosave after a pause in typing. If the server can't be reached, keep a local copy.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(async () => {
      setSaveState("saving");
      try {
        const r = await saveDraftAction(answers);
        if (r.ok) { setSaveState("saved"); clearBackup(); } else { setSaveState("offline"); backup(answers); }
      } catch {
        setSaveState("offline");
        backup(answers);
      }
    }, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [answers]);

  function update(key: string, value: StepValue | undefined) {
    dirty.current = true;
    setAnswers((a) => withAnswer(a, key, value) as Answers);
  }

  /** The assessment's own rules for the step this question belongs to. */
  function check(field: StepField, current: Answers) {
    const step = steps.find((s) => s.fields.some((f) => f.key === field.key));
    return step ? stepErrors(step, cleanAnswers(current))[field.key] : undefined;
  }

  function submit() {
    setSubmitError("");
    startSubmit(async () => {
      try {
        const r = await submitAssessmentAction(answers);
        if (r.ok) {
          clearBackup();
          router.push("/member/customer-growth?submitted=1");
          return;
        }
        setSubmitError(r.message);
        if (r.errors) setServerErrors(r.errors);
      } catch {
        backup(answers);
        setSubmitError("We couldn't reach the server. Your answers are saved on this device; try again in a moment.");
      }
    });
  }

  return (
    <div className="cc-wizard">
      {savedOnDevice && saveState !== "offline" && (
        <div className="cc-restore" role="status">
          <span>You have answers saved on this device that didn&rsquo;t reach the server.</span>
          <button type="button" className="text-button" onClick={() => { dirty.current = true; setAnswers(cleanAnswers(parseBackup(savedOnDevice))); clearBackup(); }}>Restore them</button>
          <button type="button" className="text-button" onClick={clearBackup}>Discard</button>
        </div>
      )}

      <StepForm
        id="cc" fields={fields} answers={answers} onAnswer={update} onComplete={submit}
        validate={(f, a) => check(f, a as Answers)} errors={serverErrors} pending={submitting}
        submitLabel="Submit assessment" submitIcon={<Send size={16} aria-hidden="true" />}
        meta={
          <span className={`cc-save is-${saveState}`} aria-live="polite">
            {saveState === "saving" && <><Loader2 size={13} aria-hidden="true" className="spin" />Saving…</>}
            {saveState === "saved" && <><Check size={13} aria-hidden="true" />Draft saved</>}
            {saveState === "offline" && <><CloudOff size={13} aria-hidden="true" />Not saved to the server yet. Kept on this device.</>}
          </span>
        }
        banner={submitError ? <p className="form-error" role="alert">{submitError}</p> : null}
        review={{
          title: "Check your answers",
          hint: resubmitting ? "Submitting again keeps your earlier version on record." : "Nothing is shared with anyone until you ask for an introduction and they accept.",
          render: (edit) => <ReviewList steps={steps} answers={answers} onEdit={edit} />,
        }}
      />
    </div>
  );
}
