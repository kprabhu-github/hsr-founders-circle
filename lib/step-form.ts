// One-question-per-screen forms. The flow follows Dapta Forms' public player
// (https://github.com/Dapta-Tech/dapta-forms, MIT): one field per screen, Enter moves on,
// a single choice moves on by itself. Pure: no React, no network, shared by StepForm and tests.

export type StepFieldType =
  | "text" | "email" | "tel" | "url" | "number" | "textarea"
  | "choice" | "multi" | "select" | "consent" | "statement";

export interface StepOption { key: string; label: string; hint?: string }

export interface StepField {
  key: string;
  type: StepFieldType;
  label: string;
  hint?: string;
  placeholder?: string;
  options?: readonly StepOption[];
  required?: boolean;
  /** Characters for text, items for multi, value for number. */
  min?: number;
  max?: number;
  autoComplete?: string;
  /** Small label above the question, e.g. the section it belongs to. */
  section?: string;
}

export type StepValue = string | string[] | number | boolean;
export type StepAnswers = Record<string, StepValue>;

/** Fields that never take an answer. */
export const isStatement = (field: StepField) => field.type === "statement";

/** A single choice moves on as soon as it's picked; everything else waits for Continue/Enter. */
export const autoAdvances = (field: StepField) => field.type === "choice";

/** Option shortcut keys: A, B, C… (only the first 26 options get one). */
export function optionLetter(index: number): string | null {
  return index >= 0 && index < 26 ? String.fromCharCode(65 + index) : null;
}

/** The option index a pressed key picks, or -1. */
export function optionIndexForKey(key: string, optionCount: number): number {
  if (key.length !== 1) return -1;
  const i = key.toUpperCase().charCodeAt(0) - 65;
  return i >= 0 && i < Math.min(optionCount, 26) ? i : -1;
}

export function isEmptyValue(value: StepValue | undefined): boolean {
  if (value === undefined || value === false) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isWebUrl(text: string): boolean {
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** The generic check for a field: required, lengths, counts, email, URL and number range. */
export function checkField(field: StepField, value: StepValue | undefined): string | undefined {
  if (isStatement(field)) return undefined;
  if (isEmptyValue(value)) {
    if (!field.required) return undefined;
    if (field.type === "consent") return "Please tick this box to continue.";
    if (field.type === "choice" || field.type === "select") return "Please choose an option.";
    if (field.type === "multi") return "Please choose at least one option.";
    return "Please answer this question.";
  }

  if (field.type === "multi") {
    const count = Array.isArray(value) ? value.length : 1;
    if (field.min && count < field.min) return `Choose at least ${field.min}.`;
    if (field.max && count > field.max) return `Choose up to ${field.max}.`;
    return undefined;
  }

  if (field.type === "number") {
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return "Enter a number.";
    if (field.min !== undefined && n < field.min) return `Enter a number of at least ${field.min}.`;
    if (field.max !== undefined && n > field.max) return `Enter a number no higher than ${field.max}.`;
    return undefined;
  }

  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (field.min && text.length < field.min) return `Please write at least ${field.min} characters.`;
  if (field.max && text.length > field.max) return `Keep this under ${field.max} characters.`;
  if (field.type === "email" && !EMAIL.test(text)) return "Enter a valid email address, like you@company.com.";
  if (field.type === "url" && !isWebUrl(text)) return "Enter a web address, like https://example.com.";
  if (field.type === "tel" && text.replace(/\D/g, "").length < 8) return "Enter a phone number with at least 8 digits.";
  return undefined;
}

/** The first field (in order) that has an error, or -1. */
export function firstErrorIndex(fields: readonly StepField[], errors: Partial<Record<string, string>> | undefined): number {
  if (!errors) return -1;
  return fields.findIndex((f) => Boolean(errors[f.key]));
}

/** Raw values for server-side validators: lists stay lists, a ticked box is "yes", empty is dropped. */
export function toRawValues(answers: StepAnswers): Record<string, string | string[]> {
  const raw: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(answers)) {
    if (value === false || value === undefined) continue;
    if (Array.isArray(value)) raw[key] = [...value];
    else raw[key] = value === true ? "yes" : String(value);
  }
  return raw;
}

/** The same values as FormData, for server actions that read a form. */
export function toFormData(answers: StepAnswers, extra: Record<string, string> = {}): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(extra)) data.append(key, value);
  for (const [key, value] of Object.entries(toRawValues(answers))) {
    for (const v of Array.isArray(value) ? value : [value]) data.append(key, v);
  }
  return data;
}

/** Answers rebuilt from a server action's echoed values, so nothing typed is lost after an error. */
export function fromRawValues(fields: readonly StepField[], raw: Record<string, string | string[]> | undefined): StepAnswers {
  const answers: StepAnswers = {};
  if (!raw) return answers;
  for (const field of fields) {
    const value = raw[field.key];
    if (value === undefined || value === "") continue;
    if (field.type === "multi") answers[field.key] = Array.isArray(value) ? value : [value];
    else if (field.type === "consent") { if ((Array.isArray(value) ? value[0] : value) === "yes") answers[field.key] = true; }
    else answers[field.key] = Array.isArray(value) ? value[0] ?? "" : value;
  }
  return answers;
}

/** Ticks or unticks one option of a multi-select, keeping at most `max`. */
export function toggleOption(selected: readonly string[], key: string, max?: number): string[] {
  if (selected.includes(key)) return selected.filter((k) => k !== key);
  if (max && selected.length >= max) return [...selected];
  return [...selected, key];
}

/** A copy without `key`. */
export function omitKey<T>(record: Readonly<Record<string, T>>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}

/** Answers with one value set, or removed when `value` is undefined. */
export function withAnswer(answers: StepAnswers, key: string, value: StepValue | undefined): StepAnswers {
  return value === undefined ? omitKey(answers, key) : { ...answers, [key]: value };
}
