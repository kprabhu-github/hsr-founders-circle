"use client";

// One question per screen. The flow is ported from Dapta Forms' public player
// (https://github.com/Dapta-Tech/dapta-forms, MIT License, © 2026 Dapta), rebuilt in our
// own components and styles. Answers live in the parent, so autosave and server actions stay there.

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, CornerDownLeft, Loader2 } from "lucide-react";
import {
  autoAdvances, checkField, firstErrorIndex, omitKey, optionIndexForKey,
  type StepAnswers, type StepField, type StepValue,
} from "@/lib/step-form";
import StepControl from "./StepControl";

/** Long enough to see the picked option light up before the next question slides in. */
const AUTO_ADVANCE_MS = 260;

type FieldErrors = Partial<Record<string, string>>;

export interface StepFormReview {
  title: string;
  hint?: string;
  /** The summary; `edit(key)` jumps back to that question. */
  render: (edit: (key: string) => void) => ReactNode;
}

export interface StepFormProps {
  /** Prefix for element ids; unique on the page. */
  id: string;
  /** The questions currently shown, in order (hidden branches already left out). */
  fields: readonly StepField[];
  answers: StepAnswers;
  onAnswer: (key: string, value: StepValue | undefined) => void;
  /** Every question passed its checks: send the answers. */
  onComplete: () => void;
  /** Extra checks after the generic ones (lengths, formats, required). */
  validate?: (field: StepField, answers: StepAnswers) => string | undefined;
  /** Errors from the server, keyed by field. Pass a stable object (e.g. action state): a new one jumps to its first question. */
  errors?: FieldErrors;
  pending?: boolean;
  submitLabel: string;
  submitIcon?: ReactNode;
  review?: StepFormReview;
  /** Shown beside the step counter, e.g. the save state. */
  meta?: ReactNode;
  /** Shown above the question, e.g. a server message. */
  banner?: ReactNode;
  /** Shown under the final button: privacy notes, prices. */
  footer?: ReactNode;
  /** Content for `statement` fields, by key. */
  statements?: Record<string, ReactNode>;
  compact?: boolean;
}

const prefersStill = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
const isTyping = (el: HTMLElement) =>
  el.tagName === "TEXTAREA" || el.tagName === "SELECT" ||
  (el.tagName === "INPUT" && !["radio", "checkbox"].includes((el as HTMLInputElement).type));

export default function StepForm(props: StepFormProps) {
  const { id, fields, answers, onAnswer, onComplete, validate, errors, pending = false, submitLabel, submitIcon, review, meta, banner, footer, statements, compact } = props;
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [localError, setLocalError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<FieldErrors>(errors ?? {});
  const [seenErrors, setSeenErrors] = useState(errors);
  const root = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // New server errors: show them and go to the first question they're about.
  if (errors !== seenErrors) {
    setSeenErrors(errors);
    setServerErrors(errors ?? {});
    const first = firstErrorIndex(fields, errors);
    if (first >= 0) { setIndex(first); setDir("back"); setLocalError(null); }
  }

  const total = fields.length;
  const at = Math.min(index, review ? total : total - 1);
  const reviewing = Boolean(review) && at >= total;
  const field = reviewing ? undefined : fields[at];
  const isLast = at === total - 1;
  const error = field ? localError ?? serverErrors[field.key] ?? null : null;
  const fid = field ? `${id}-${field.key}` : `${id}-review`;
  const questionId = `${fid}-q`;
  const screens = total + (review ? 1 : 0);

  // A pending auto-advance belongs to the screen it was picked on.
  useEffect(() => () => { if (advanceTimer.current) clearTimeout(advanceTimer.current); }, [at, reviewing]);

  // After moving (never on first load), bring the form into view and put focus on the answer.
  useEffect(() => {
    if (!moved) return;
    const el = root.current;
    if (!el) return;
    el.scrollIntoView({ block: "nearest", behavior: prefersStill() ? "auto" : "smooth" });
    const control = el.querySelector<HTMLElement>(".sf-screen input:not([disabled]), .sf-screen textarea, .sf-screen select");
    const heading = el.querySelector<HTMLElement>(".sf-question");
    (finePointer() && control ? control : heading ?? control)?.focus({ preventScroll: true });
  }, [at, reviewing, moved]);

  function go(next: number, direction: "next" | "back") {
    setMoved(true);
    setDir(direction);
    setLocalError(null);
    setIndex(next);
  }

  function goNext(current: StepAnswers = answers) {
    if (!field || pending) return;
    const message = checkField(field, current[field.key]) ?? validate?.(field, current);
    if (message) {
      setLocalError(message);
      root.current?.querySelector<HTMLElement>(".sf-screen input:not([disabled]), .sf-screen textarea, .sf-screen select")?.focus();
      return;
    }
    if (isLast && !review) { setLocalError(null); onComplete(); return; }
    go(at + 1, "next");
  }

  function answer(key: string, value: StepValue | undefined) {
    onAnswer(key, value);
    setLocalError(null);
    if (serverErrors[key]) setServerErrors((e) => omitKey(e, key));
  }

  function pick(key: string) {
    if (!field) return;
    answer(field.key, key);
    if (!autoAdvances(field)) return;
    const next = { ...answers, [field.key]: key };
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(() => goNext(next), AUTO_ADVANCE_MS);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (pending || reviewing || !field || e.nativeEvent.isComposing) return;
    const target = e.target as HTMLElement;
    if (e.key === "Enter") {
      if (target.tagName === "BUTTON" || target.tagName === "A") return;
      if (target.tagName === "TEXTAREA" && !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      goNext();
      return;
    }
    if (isTyping(target) || e.metaKey || e.ctrlKey || e.altKey || !field.options) return;
    if (field.type !== "choice" && field.type !== "multi") return;
    const i = optionIndexForKey(e.key, field.options.length);
    if (i < 0) return;
    e.preventDefault();
    const option = field.options[i];
    if (field.type === "choice") return pick(option.key);
    root.current?.querySelectorAll<HTMLInputElement>(".sf-option input")[i]?.click();
  }

  const nextLabel = isLast ? (review ? "Review answers" : submitLabel) : "OK";
  const showFooter = reviewing || (isLast && !review);
  const describedBy = field ? [field.hint ? `${fid}-hint` : "", error ? `${fid}-error` : ""].filter(Boolean).join(" ") || undefined : undefined;

  return (
    <div ref={root} className={`sf${compact ? " is-compact" : ""}`} onKeyDown={onKeyDown}>
      {screens > 1 && (
        <>
          <div className="sf-progress" role="progressbar" aria-label="Form progress" aria-valuemin={1} aria-valuemax={screens} aria-valuenow={at + 1}
            aria-valuetext={reviewing ? "Review" : `Question ${at + 1} of ${total}`}>
            <span style={{ width: `${Math.round(((at + 1) / screens) * 100)}%` }} />
          </div>
          <div className="sf-meta">
            <span>{reviewing ? "Review" : `${at + 1} of ${total}`}</span>
            {meta}
          </div>
        </>
      )}
      <div className="sf-card">
        {banner}
        {reviewing && review ? (
          <section className="sf-screen" data-dir={dir} key="review" aria-labelledby={questionId}>
            <h2 className="sf-question" id={questionId} tabIndex={-1}>{review.title}</h2>
            {review.hint && <p className="sf-hint">{review.hint}</p>}
            {review.render((key) => { const i = fields.findIndex((f) => f.key === key); if (i >= 0) go(i, "back"); })}
            <div className="sf-actions">
              <button type="button" className="button button-light" onClick={() => go(total - 1, "back")} disabled={pending}><ArrowLeft size={16} aria-hidden="true" />Back</button>
              <button type="button" className="button button-red" onClick={onComplete} disabled={pending} aria-busy={pending}>
                {pending ? <Loader2 size={16} className="spin" aria-hidden="true" /> : submitIcon}{pending ? "Sending…" : submitLabel}
              </button>
            </div>
            {showFooter && footer}
          </section>
        ) : field ? (
          <section className="sf-screen" data-dir={dir} key={field.key}>
            {field.section && <span className="sf-section">{field.section}</span>}
            {field.type !== "consent" && (
              <h2 className="sf-question" id={questionId} tabIndex={-1}>
                <span className="sf-num" aria-hidden="true">{at + 1}<ArrowRight size={12} /></span>
                <span>{field.label}{field.required && field.type !== "statement" && <span className="required-mark" aria-hidden="true"> *</span>}</span>
              </h2>
            )}
            {field.hint && <p className="sf-hint" id={`${fid}-hint`}>{field.hint}</p>}
            <div className="sf-control">
              <StepControl
                field={field} id={fid} questionId={questionId} value={answers[field.key]} invalid={Boolean(error)} describedBy={describedBy}
                statement={statements?.[field.key]} onChange={(v) => answer(field.key, v)} onPick={pick}
              />
            </div>
            {error && <p className="field-error sf-error" id={`${fid}-error`} role="alert">{error}</p>}
            <div className="sf-actions">
              {at > 0
                ? <button type="button" className="button button-light" onClick={() => go(at - 1, "back")} disabled={pending}><ArrowLeft size={16} aria-hidden="true" />Back</button>
                : <span />}
              <span className="sf-next">
                <span className="sf-enter" aria-hidden="true">
                  {field.type === "textarea" ? "Ctrl/⌘ + Enter" : "press Enter"}<CornerDownLeft size={12} />
                </span>
                <button type="button" className="button button-red" onClick={() => goNext()} disabled={pending} aria-busy={pending}>
                  {pending && isLast ? <Loader2 size={16} className="spin" aria-hidden="true" /> : isLast && !review ? submitIcon : null}
                  {pending && isLast ? "Sending…" : nextLabel}
                  {!isLast && <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </span>
            </div>
            {showFooter && footer}
          </section>
        ) : null}
      </div>
    </div>
  );
}
