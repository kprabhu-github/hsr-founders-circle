"use client";

import { useState, useTransition } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { draftMatchNotesAction, type MatchNotesResult } from "@/app/admin/customer-growth/actions";

const FIT = { strong: { label: "Strong fit", tier: "high" }, possible: { label: "Possible fit", tier: "possible" }, weak: { label: "Weak fit", tier: "not_suitable" } } as const;

interface Props {
  profileId: string;
  purpose: string;
  count: number; // eligible candidates the notes will cover
  ready: boolean;
}

/** Operator-only AI drafts for the top candidates. Shown once, never saved, never sent to anyone. */
export default function AiMatchNotes({ profileId, purpose, count, ready }: Props) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<MatchNotesResult | null>(null);

  if (!ready) {
    return <p className="cc-note"><Sparkles size={14} aria-hidden="true" /> AI notes are off. They turn on once the member-data privacy notice is approved and <code>AI_MEMBER_DATA_ENABLED</code> is set.</p>;
  }
  if (count === 0) return null;

  const run = () => start(async () => {
    try { setResult(await draftMatchNotesAction(profileId, purpose)); } catch { setResult({ status: "error", message: "Something went wrong. Nothing was changed." }); }
  });

  return (
    <section className="cc-card cc-card-wide cc-ai-notes" aria-labelledby="ai-notes-heading">
      <h3 id="ai-notes-heading"><Sparkles size={16} aria-hidden="true" /> AI notes on the top {count}</h3>
      <p className="cc-note">Drafted from the founder&rsquo;s brief and each helper&rsquo;s opt-in note. Member names, emails, links and phone numbers are removed before sending. You decide who to suggest; nothing here is saved or shown to members.</p>
      <div className="cc-actions">
        <button type="button" className="button button-light" onClick={run} disabled={pending}>
          {pending && <Loader2 size={15} className="spin" aria-hidden="true" />}{result?.status === "ok" ? "Draft again" : "Draft AI notes"}
        </button>
      </div>
      <div aria-live="polite">
        {result?.status === "disabled" && <p className="form-error" role="alert">AI notes are switched off on this server.</p>}
        {result?.status === "limited" && <p className="form-error" role="alert">You&rsquo;ve reached today&rsquo;s limit for AI notes. Try again in about {result.retryMinutes} minutes.</p>}
        {result?.status === "error" && <p className="form-error" role="alert">{result.message}</p>}
        {result?.status === "ok" && (
          result.notes.length === 0
            ? <p className="cc-note">The AI returned no usable notes. Use the rule-based reasons above.</p>
            : <ul className="cc-list cc-ai-list">
                {result.notes.map((n) => (
                  <li key={n.memberId} className="cc-card">
                    <p><strong>{n.name}</strong> <span className={`cc-tier is-${FIT[n.fit].tier}`}>{FIT[n.fit].label}</span></p>
                    <p>{n.why}</p>
                    <dl className="cc-brief">
                      <div><dt>Ask first</dt><dd>{n.askFirst}</dd></div>
                      <div><dt>Watch out</dt><dd>{n.watchOut}</dd></div>
                    </dl>
                  </li>
                ))}
              </ul>
        )}
      </div>
    </section>
  );
}
