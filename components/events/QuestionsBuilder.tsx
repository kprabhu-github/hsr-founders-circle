"use client";

import { Plus, Trash2 } from "lucide-react";
import { MAX_QUESTIONS, type QuestionKind } from "@/lib/events/registration";

export interface QuestionDraft {
  id: string;
  label: string;
  kind: QuestionKind;
  options: string[];
  required: boolean;
}

const KIND_LABEL: Record<QuestionKind, string> = {
  short: "Short answer",
  long: "Paragraph",
  choice: "Pick one",
  checkbox: "Tick box (yes or no)",
};

/** Up to five questions guests answer when they register. Answers are seen only by organizers. */
export default function QuestionsBuilder({ value, onChange }: { value: QuestionDraft[]; onChange: (next: QuestionDraft[]) => void }) {
  const update = (i: number, patch: Partial<QuestionDraft>) => onChange(value.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i));
  const add = () => onChange([...value, { id: "", label: "", kind: "short", options: [], required: false }]);

  return (
    <div className="event-questions">
      {value.length === 0 && <p className="field-hint">No questions: people register in one click.</p>}
      {value.map((q, i) => (
        <fieldset key={i} className="event-question">
          <legend className="sr-only">Question {i + 1}</legend>
          <div className="form-row-2">
            <label className="form-field" htmlFor={`ev-q-${i}-label`}>Question {i + 1}
              <input id={`ev-q-${i}-label`} type="text" maxLength={200} value={q.label} onChange={(e) => update(i, { label: e.target.value })} placeholder="e.g. What are you building?" />
            </label>
            <label className="form-field" htmlFor={`ev-q-${i}-kind`}>Answer type
              <select id={`ev-q-${i}-kind`} value={q.kind} onChange={(e) => update(i, { kind: e.target.value as QuestionKind })}>
                {Object.entries(KIND_LABEL).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
          </div>
          {q.kind === "choice" && (
            <label className="form-field" htmlFor={`ev-q-${i}-options`}>Choices <small>One per line, at least two.</small>
              <textarea id={`ev-q-${i}-options`} rows={3} value={q.options.join("\n")} onChange={(e) => update(i, { options: e.target.value.split("\n") })} />
            </label>
          )}
          <div className="event-question-foot">
            <label className="consent-check"><input type="checkbox" checked={q.required} onChange={(e) => update(i, { required: e.target.checked })} />Required</label>
            <button type="button" className="text-button" onClick={() => remove(i)}><Trash2 size={14} aria-hidden="true" /> Remove<span className="sr-only"> question {i + 1}</span></button>
          </div>
        </fieldset>
      ))}
      {value.length < MAX_QUESTIONS && (
        <button type="button" className="button button-light event-question-add" onClick={add}><Plus size={15} aria-hidden="true" /> Add a question</button>
      )}
    </div>
  );
}
