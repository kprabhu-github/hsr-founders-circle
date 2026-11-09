"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CloudOff, Loader2, Pencil, Send } from "lucide-react";
import { cleanAnswers, stepErrors, visibleSteps, type Answers, type Field, type Step, type StepErrors } from "@/lib/circle-connect/assessment";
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

function FieldInput({ field, value, error, onChange }: { field: Field; value: Answers[string] | undefined; error?: string; onChange: (v: Answers[string] | undefined) => void }) {
  const id = `cc-${field.key}`;
  const describedBy = [field.hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  const head = (
    <>
      <span className="cc-label">{field.label}{field.required && field.type !== "consent" && <span className="required-mark" aria-hidden="true"> *</span>}</span>
      {field.hint && <small id={`${id}-hint`}>{field.hint}</small>}
    </>
  );
  const err = error && <span className="form-error" id={`${id}-error`} role="alert">{error}</span>;

  if (field.type === "choice" || field.type === "multi") {
    const multi = field.type === "multi";
    const selected = multi ? (Array.isArray(value) ? value : []) : value;
    return (
      <fieldset className="cc-field cc-options" aria-describedby={describedBy} aria-invalid={Boolean(error)}>
        <legend>{head}</legend>
        <div className={`cc-option-grid${(field.options?.length ?? 0) > 6 ? " is-dense" : ""}`}>
          {field.options?.map((o) => {
            const checked = multi ? (selected as string[]).includes(o.key) : selected === o.key;
            return (
              <label key={o.key} className={`cc-option${checked ? " is-checked" : ""}`}>
                <input
                  type={multi ? "checkbox" : "radio"} name={id} value={o.key} checked={checked}
                  onChange={() => {
                    if (!multi) return onChange(o.key);
                    const list = selected as string[];
                    const next = checked ? list.filter((k) => k !== o.key) : [...list, o.key].slice(0, field.max ?? 10);
                    onChange(next.length ? next : undefined);
                  }}
                />
                <span>{o.label}</span>
                {checked && <Check size={15} aria-hidden="true" />}
              </label>
            );
          })}
        </div>
        {multi && field.max && field.max < (field.options?.length ?? 0) && <small className="cc-count">Up to {field.max}.</small>}
        {err}
      </fieldset>
    );
  }

  if (field.type === "consent") {
    return (
      <div className="cc-field">
        <label className="consent-check cc-consent">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked ? true : undefined)} aria-describedby={describedBy} aria-invalid={Boolean(error)} />
          <span>{field.label}{field.required && <span className="required-mark" aria-hidden="true"> *</span>}</span>
        </label>
        {err}
      </div>
    );
  }

  const common = { id, "aria-describedby": describedBy, "aria-invalid": Boolean(error) };
  const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
  return (
    <div className="cc-field">
      <label htmlFor={id}>{head}</label>
      {field.type === "textarea" ? (
        <textarea {...common} rows={4} maxLength={field.max} value={text} onChange={(e) => onChange(e.target.value || undefined)} />
      ) : (
        <input
          {...common}
          type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"}
          inputMode={field.type === "number" ? "numeric" : field.type === "url" ? "url" : undefined}
          min={field.type === "number" ? 1 : undefined} max={field.type === "number" ? field.max : undefined}
          maxLength={field.type === "number" ? undefined : field.max}
          value={text}
          onChange={(e) => onChange(e.target.value === "" ? undefined : field.type === "number" ? Number(e.target.value) : e.target.value)}
        />
      )}
      {field.max && field.type !== "number" && <small className="cc-count" aria-hidden="true">{text.length}/{field.max}</small>}
      {err}
    </div>
  );
}

function ReviewList({ steps, answers, onEdit }: { steps: Step[]; answers: Answers; onEdit: (i: number) => void }) {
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
      {steps.map((s, i) => (
        <li key={s.id}>
          <div className="cc-review-head"><h3>{s.title}</h3><button type="button" className="text-button" onClick={() => onEdit(i)}><Pencil size={14} aria-hidden="true" />Edit</button></div>
          <dl>{s.fields.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{show(f)}</dd></div>)}</dl>
        </li>
      ))}
    </ol>
  );
}

export default function IntakeWizard({ initialAnswers, resubmitting }: { initialAnswers: Answers; resubmitting: boolean }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [index, setIndex] = useState(0);
  const [errors, setErrors] = useState<StepErrors>({});
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [submitError, setSubmitError] = useState("");
  const [submitting, startSubmit] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const savedOnDevice = useSyncExternalStore(onBackupChange, readBackup, () => null);
  const dirty = useRef(false);

  const steps = visibleSteps(answers);
  const reviewing = index >= steps.length;
  const step = steps[Math.min(index, steps.length - 1)];
  const progress = Math.round((Math.min(index, steps.length) / steps.length) * 100);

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

  useEffect(() => { heading.current?.focus(); }, [index]);

  function update(key: string, value: Answers[string] | undefined) {
    dirty.current = true;
    setAnswers((a) => {
      const next = { ...a };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    });
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  function goNext() {
    const e = stepErrors(step, cleanAnswers(answers));
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`cc-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setIndex((i) => i + 1);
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
        if (r.stepId) {
          const i = steps.findIndex((s) => s.id === r.stepId);
          if (i >= 0) { setIndex(i); setErrors(r.errors ?? {}); }
        }
      } catch {
        backup(answers);
        setSubmitError("We couldn't reach the server. Your answers are saved on this device; try again in a moment.");
      }
    });
  }

  return (
    <div className="cc-wizard">
      <div className="cc-progress" role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="cc-wizard-meta">
        <span>{reviewing ? "Review" : `Step ${index + 1} of ${steps.length}`}</span>
        <span className={`cc-save is-${saveState}`} aria-live="polite">
          {saveState === "saving" && <><Loader2 size={13} aria-hidden="true" className="spin" />Saving…</>}
          {saveState === "saved" && <><Check size={13} aria-hidden="true" />Draft saved</>}
          {saveState === "offline" && <><CloudOff size={13} aria-hidden="true" />Not saved to the server yet. Kept on this device.</>}
        </span>
      </div>

      {savedOnDevice && saveState !== "offline" && (
        <div className="cc-restore" role="status">
          <span>You have answers saved on this device that didn&rsquo;t reach the server.</span>
          <button type="button" className="text-button" onClick={() => { dirty.current = true; setAnswers(cleanAnswers(parseBackup(savedOnDevice))); clearBackup(); }}>Restore them</button>
          <button type="button" className="text-button" onClick={clearBackup}>Discard</button>
        </div>
      )}

      {reviewing ? (
        <section className="cc-step" aria-labelledby="cc-step-title">
          <h2 id="cc-step-title" ref={heading} tabIndex={-1}>Check your answers</h2>
          <p className="cc-step-hint">{resubmitting ? "Submitting again keeps your earlier version on record." : "Nothing is shared with anyone until you ask for an introduction and they accept."}</p>
          <ReviewList steps={steps} answers={answers} onEdit={(i) => setIndex(i)} />
          {submitError && <p className="form-error" role="alert">{submitError}</p>}
          <div className="cc-nav">
            <button type="button" className="button button-light" onClick={() => setIndex(steps.length - 1)}><ArrowLeft size={16} aria-hidden="true" />Back</button>
            <button type="button" className="button button-red" onClick={submit} disabled={submitting}>
              {submitting ? <><Loader2 size={16} aria-hidden="true" className="spin" />Submitting…</> : <><Send size={16} aria-hidden="true" />Submit assessment</>}
            </button>
          </div>
        </section>
      ) : (
        <form className="cc-step" aria-labelledby="cc-step-title" onSubmit={(e) => { e.preventDefault(); goNext(); }} noValidate>
          <h2 id="cc-step-title" ref={heading} tabIndex={-1}>{step.title}</h2>
          {step.hint && <p className="cc-step-hint">{step.hint}</p>}
          {step.fields.map((f) => <FieldInput key={f.key} field={f} value={answers[f.key]} error={errors[f.key]} onChange={(v) => update(f.key, v)} />)}
          <div className="cc-nav">
            {index > 0 ? <button type="button" className="button button-light" onClick={() => setIndex((i) => i - 1)}><ArrowLeft size={16} aria-hidden="true" />Back</button> : <span />}
            <button type="submit" className="button button-red">{index === steps.length - 1 ? "Review answers" : "Next"}<ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </form>
      )}
    </div>
  );
}
