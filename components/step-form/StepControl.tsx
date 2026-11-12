"use client";

import { useRef, type ReactNode } from "react";
import { Check } from "lucide-react";
import { optionLetter, toggleOption, type StepField, type StepValue } from "@/lib/step-form";

export interface StepControlProps {
  field: StepField;
  id: string;
  questionId: string;
  value: StepValue | undefined;
  invalid: boolean;
  describedBy?: string;
  statement?: ReactNode;
  onChange: (value: StepValue | undefined) => void;
  /** A single choice was picked by pointer or letter key: the form may move on. */
  onPick: (key: string) => void;
}

const INPUT_TYPE: Partial<Record<StepField["type"], string>> = { email: "email", tel: "tel", url: "url", number: "number", text: "text" };
const INPUT_MODE: Partial<Record<StepField["type"], "email" | "tel" | "url" | "numeric">> = { email: "email", tel: "tel", url: "url", number: "numeric" };

function OptionKey({ index, checked }: { index: number; checked: boolean }) {
  const letter = optionLetter(index);
  if (!letter) return null;
  return <kbd className="sf-key" aria-hidden="true">{checked ? <Check size={13} /> : letter}</kbd>;
}

/** The input for one question. Every control is labelled by the question heading. */
export default function StepControl({ field, id, questionId, value, invalid, describedBy, statement, onChange, onPick }: StepControlProps) {
  // Arrow keys move a radio group's selection too; only a click or tap should move the form on.
  const pointerPick = useRef(false);
  const aria = { "aria-labelledby": questionId, "aria-describedby": describedBy, "aria-invalid": invalid || undefined };

  if (field.type === "statement") return statement ? <div className="sf-statement">{statement}</div> : null;

  if (field.type === "choice" || field.type === "multi") {
    const multi = field.type === "multi";
    const selected = multi ? (Array.isArray(value) ? value : []) : typeof value === "string" ? value : "";
    const atMax = multi && Boolean(field.max) && (selected as string[]).length >= (field.max ?? 0);
    return (
      <div className="sf-options" role={multi ? "group" : "radiogroup"} {...aria}>
        {field.options?.map((o, i) => {
          const checked = multi ? (selected as string[]).includes(o.key) : selected === o.key;
          return (
            <label key={o.key} className={`sf-option${checked ? " is-checked" : ""}`} onPointerDown={() => { pointerPick.current = true; }}>
              <input
                type={multi ? "checkbox" : "radio"} name={id} value={o.key} checked={checked}
                id={i === 0 ? id : undefined}
                disabled={multi && atMax && !checked}
                onChange={() => {
                  if (multi) {
                    const next = toggleOption(selected as string[], o.key, field.max);
                    onChange(next.length ? next : undefined);
                    return;
                  }
                  if (pointerPick.current) onPick(o.key);
                  else onChange(o.key);
                  pointerPick.current = false;
                }}
              />
              <OptionKey index={i} checked={checked} />
              <span className="sf-option-text">{o.label}{o.hint && <small>{o.hint}</small>}</span>
            </label>
          );
        })}
      </div>
    );
  }

  if (field.type === "consent") {
    return (
      <label className={`sf-option sf-consent${value === true ? " is-checked" : ""}`}>
        <input type="checkbox" id={id} checked={value === true} aria-describedby={describedBy} aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.checked ? true : undefined)} />
        <kbd className="sf-key" aria-hidden="true">{value === true ? <Check size={13} /> : null}</kbd>
        <span className="sf-option-text">{field.label}{field.required && <span className="required-mark" aria-hidden="true"> *</span>}</span>
      </label>
    );
  }

  if (field.type === "select") {
    return (
      <select id={id} className="sf-input" {...aria} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value || undefined)}>
        <option value="">Choose one</option>
        {field.options?.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
    );
  }

  const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
  const showCount = Boolean(field.max) && field.type !== "number";

  if (field.type === "textarea") {
    return (
      <>
        <textarea id={id} className="sf-input" rows={4} {...aria} maxLength={field.max} placeholder={field.placeholder} value={text}
          onChange={(e) => onChange(e.target.value || undefined)} />
        {showCount && <small className="sf-count" aria-hidden="true">{text.length}/{field.max}</small>}
      </>
    );
  }

  return (
    <>
      <input
        id={id} className="sf-input" {...aria}
        type={INPUT_TYPE[field.type] ?? "text"} inputMode={INPUT_MODE[field.type]}
        autoComplete={field.autoComplete} placeholder={field.placeholder}
        min={field.type === "number" ? field.min : undefined} max={field.type === "number" ? field.max : undefined}
        maxLength={field.type === "number" ? undefined : field.max}
        value={text}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") return onChange(undefined);
          onChange(field.type === "number" ? Number(raw) : raw);
        }}
      />
      {showCount && <small className="sf-count" aria-hidden="true">{text.length}/{field.max}</small>}
    </>
  );
}
