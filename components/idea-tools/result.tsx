"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Check, CircleHelp, ShieldCheck, X } from "lucide-react";

// Shared result card for the idea-stage tools: a dark headline band with the one number
// that matters, then supporting stats, visuals and next steps on white.

export type Tone = "good" | "warn" | "bad" | "neutral";

export function ResultCard({ label, value, unit, status, tone = "neutral", visual, children, note, textValue = false }: {
  label: string;
  textValue?: boolean; // a phrase rather than a number: set smaller so it wraps cleanly
  value: ReactNode;
  unit?: string;
  status?: string;
  tone?: Tone;
  visual?: ReactNode; // shown beside the headline (e.g. a score ring)
  children?: ReactNode;
  note: string;
}) {
  return (
    <aside className={`result-card tone-${tone}`} aria-live="polite" aria-label="Result">
      <div className="result-hero">
        <div className="result-hero-copy">
          <span className="result-label">{label}</span>
          <strong className={`result-value${textValue ? " is-text" : ""}`}>{value}{unit && <small>{unit}</small>}</strong>
          {status && <span className="result-status">{status}</span>}
        </div>
        {visual && <div className="result-hero-visual">{visual}</div>}
      </div>
      {children && <div className="result-body">{children}</div>}
      <p className="result-note"><ShieldCheck size={14} aria-hidden="true" />{note}</p>
    </aside>
  );
}

/** Shown before the founder has entered enough to calculate. Mirrors the filled layout. */
export function ResultPlaceholder({ label, hint, tiles, note }: { label: string; hint: string; tiles: string[]; note: string }) {
  return (
    <aside className="result-card is-empty" aria-live="polite" aria-label="Result">
      <div className="result-hero">
        <div className="result-hero-copy">
          <span className="result-label">{label}</span>
          <strong className="result-value" aria-hidden="true">—</strong>
          <span className="result-hint">{hint}</span>
        </div>
      </div>
      <div className="result-body">
        <div className="stat-grid">
          {tiles.map((t) => <div key={t} className="stat-tile"><span>{t}</span><strong aria-hidden="true">—</strong></div>)}
        </div>
      </div>
      <p className="result-note"><ShieldCheck size={14} aria-hidden="true" />{note}</p>
    </aside>
  );
}

export function ResultError({ message }: { message: string }) {
  return (
    <aside className="result-card tone-bad" aria-live="polite" aria-label="Result">
      <div className="result-hero"><div className="result-hero-copy"><span className="result-label">Check your inputs</span><span className="result-hint">{message}</span></div></div>
    </aside>
  );
}

export function StatGrid({ items }: { items: { label: string; value: ReactNode; hint?: string; tone?: Tone }[] }) {
  return (
    <dl className="stat-grid">
      {items.map((s) => (
        <div key={s.label} className={`stat-tile${s.tone ? ` tone-${s.tone}` : ""}`}>
          <dt>{s.label}</dt>
          <dd><strong>{s.value}</strong>{s.hint && <small>{s.hint}</small>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ResultBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="result-block">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

/** Horizontal bars, each scaled to the largest value (or to `max`). */
export function BarList({ items, max }: { items: { label: string; value: number; display: ReactNode; tone?: Tone }[]; max?: number }) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="bar-list">
      {items.map((i) => (
        <li key={i.label} className={i.tone ? `tone-${i.tone}` : undefined}>
          <span className="bar-list-row"><span>{i.label}</span><strong>{i.display}</strong></span>
          <span className="bar-track" aria-hidden="true"><span style={{ width: `${Math.max(3, (i.value / top) * 100)}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

export function ScoreRing({ value, max = 100 }: { value: number; max?: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const share = Math.min(1, Math.max(0, value / max));
  return (
    <svg className="score-ring" viewBox="0 0 84 84" aria-hidden="true">
      <circle cx="42" cy="42" r={r} className="score-ring-track" />
      <circle cx="42" cy="42" r={r} className="score-ring-fill" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 42 42)" />
    </svg>
  );
}

export function NumberedSteps({ steps }: { steps: string[] }) {
  return <ol className="numbered-steps">{steps.map((s, i) => <li key={s}><span aria-hidden="true">{i + 1}</span>{s}</li>)}</ol>;
}

export function Callout({ tone = "warn", children }: { tone?: Tone; children: ReactNode }) {
  return <p className={`result-callout tone-${tone}`}>{children}</p>;
}

const MARK_ICON = { pass: Check, fail: X, check: CircleHelp, good: Check, warn: AlertTriangle } as const;
const MARK_LABEL = { pass: "Meets this", fail: "Doesn't meet this", check: "Check this", good: "", warn: "" } as const;

/** A list where each item carries a status mark: pass/fail/check for criteria, good/warn for pros and cons. */
export function MarkList({ items }: { items: { key: string; mark: keyof typeof MARK_ICON; title?: string; text: ReactNode }[] }) {
  return (
    <ul className="mark-list">
      {items.map((i) => {
        const Icon = MARK_ICON[i.mark];
        return (
          <li key={i.key} className={`mark-${i.mark}`}>
            <span className="mark-icon"><Icon size={14} aria-hidden="true" />{MARK_LABEL[i.mark] && <span className="visually-hidden">{MARK_LABEL[i.mark]}: </span>}</span>
            <span>{i.title && <strong>{i.title}</strong>}{i.text}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** A result-card-shaped message for states with no result: signed out, not connected, working. */
export function ResultNotice({ label, title, body, tone = "neutral", busy = false, children, note }: {
  label: string; title: string; body: string; tone?: Tone; busy?: boolean; children?: ReactNode; note: string;
}) {
  return (
    <aside className={`result-card tone-${tone}${busy ? " is-busy" : ""}`} aria-live="polite" aria-busy={busy} aria-label="Result">
      <div className="result-hero">
        <div className="result-hero-copy">
          <span className="result-label">{label}</span>
          <strong className="result-value is-text">{title}</strong>
          <span className="result-hint">{body}</span>
        </div>
        {busy && <span className="result-spinner" aria-hidden="true" />}
      </div>
      {children && <div className="result-body">{children}</div>}
      <p className="result-note"><ShieldCheck size={14} aria-hidden="true" />{note}</p>
    </aside>
  );
}
