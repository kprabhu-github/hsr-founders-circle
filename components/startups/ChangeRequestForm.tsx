"use client";

import { useState, useTransition } from "react";
import { requestChangeAction } from "@/app/member/startups/actions";

/** "This is my startup": ask organizers to correct or remove the listing. */
export default function ChangeRequestForm({ slug }: { slug: string }) {
  const [kind, setKind] = useState<"correct" | "remove">("correct");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  if (msg?.ok) return <p className="cc-banner" role="status">{msg.text}</p>;
  return (
    <details className="cc-outcome sd-change">
      <summary>Is this your startup? Ask for a correction or removal</summary>
      <form className="cc-form" onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await requestChangeAction(slug, kind, note);
          setMsg(r.ok ? { ok: true, text: "Thanks. Organizers will review your request and update or remove the listing." } : { ok: false, text: r.message });
        });
      }}>
        <fieldset className="cc-inline-choice">
          <legend>What would you like?</legend>
          <label><input type="radio" name="kind" checked={kind === "correct"} onChange={() => setKind("correct")} /> Correct something</label>
          <label><input type="radio" name="kind" checked={kind === "remove"} onChange={() => setKind("remove")} /> Remove this listing</label>
        </fieldset>
        <label className="cc-field"><span className="cc-label">{kind === "correct" ? "What should change?" : "Anything we should know? (optional)"}</span>
          <textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <button type="submit" className="button button-light" disabled={pending}>Send request</button>
        {msg && !msg.ok && <p className="form-error" role="alert">{msg.text}</p>}
      </form>
    </details>
  );
}
