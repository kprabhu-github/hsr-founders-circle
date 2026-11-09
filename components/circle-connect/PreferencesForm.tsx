"use client";

import { useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { INDUSTRIES } from "@/lib/circle-connect/assessment";
import { LIMITS, PURPOSES, PURPOSE_LABEL, type Purpose } from "@/lib/circle-connect/states";
import { savePreferencesAction } from "@/app/member/customer-growth/actions";

const PURPOSE_HINT: Record<Purpose, string> = {
  buyer: "You might buy products or services like theirs, and are happy to hear a short, specific pitch.",
  connector: "You know people who might buy, and will consider introducing a founder you think is a fit.",
  mentor: "You'll share go-to-market experience in a short conversation. No selling either way.",
  partner: "You run a channel, distribution or reseller business that could carry the right product.",
};

export interface PreferencesValue { purposes: Purpose[]; industries: string[]; helpNote: string; monthlyCap: number; paused: boolean }

export default function PreferencesForm({ initial }: { initial: PreferencesValue }) {
  const [v, setV] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const toggle = <K extends "purposes" | "industries">(key: K, item: string) =>
    setV((x) => ({ ...x, [key]: (x[key] as string[]).includes(item) ? (x[key] as string[]).filter((i) => i !== item) : [...(x[key] as string[]), item] }));

  function save(next: PreferencesValue) {
    setMsg(null);
    start(async () => {
      const r = await savePreferencesAction({ ...next });
      setMsg(r.ok ? { ok: true, text: next.purposes.length ? "Saved. Operators may now suggest you, and you'll always choose whether to accept." : "Saved. You won't receive any introduction requests." } : { ok: false, text: r.message });
      if (r.ok) setV(next);
    });
  }

  return (
    <form className="cc-form" onSubmit={(e) => { e.preventDefault(); save(v); }}>
      <fieldset className="cc-field cc-options">
        <legend><span className="cc-label">I&rsquo;m open to introduction requests as a…</span><small>Off by default. You can change or withdraw this any time, and it applies straight away.</small></legend>
        <div className="cc-purpose-list">
          {PURPOSES.map((p) => (
            <label key={p} className={`cc-option cc-option-wide${v.purposes.includes(p) ? " is-checked" : ""}`}>
              <input type="checkbox" checked={v.purposes.includes(p)} onChange={() => toggle("purposes", p)} />
              <span><strong>{PURPOSE_LABEL[p]}</strong><small>{PURPOSE_HINT[p]}</small></span>
              {v.purposes.includes(p) && <Check size={15} aria-hidden="true" />}
            </label>
          ))}
        </div>
      </fieldset>

      {v.purposes.length > 0 && (
        <>
          <fieldset className="cc-field cc-options">
            <legend><span className="cc-label">Industries you know well</span><small>Up to 6. Used to suggest relevant founders to you.</small></legend>
            <div className="cc-option-grid is-dense">
              {INDUSTRIES.map((i) => (
                <label key={i.key} className={`cc-option${v.industries.includes(i.key) ? " is-checked" : ""}`}>
                  <input type="checkbox" checked={v.industries.includes(i.key)} disabled={!v.industries.includes(i.key) && v.industries.length >= 6} onChange={() => toggle("industries", i.key)} />
                  <span>{i.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="cc-field">
            <label htmlFor="cc-help-note"><span className="cc-label">How you can help, in a sentence</span><small>Founders see this (without your name) when an operator suggests you. Don&rsquo;t include contact details.</small></label>
            <textarea id="cc-help-note" rows={2} maxLength={300} value={v.helpNote} onChange={(e) => setV({ ...v, helpNote: e.target.value })} placeholder="e.g. I buy HR software for a 300-person IT services firm." />
          </div>
          <div className="cc-field">
            <label htmlFor="cc-cap"><span className="cc-label">Most requests per month</span><small>Requests waiting on you count towards this.</small></label>
            <select id="cc-cap" value={v.monthlyCap} onChange={(e) => setV({ ...v, monthlyCap: Number(e.target.value) })}>
              {Array.from({ length: LIMITS.recipientMaxMonthlyCap }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <label className="consent-check">
            <input type="checkbox" checked={v.paused} onChange={(e) => setV({ ...v, paused: e.target.checked })} />
            <span>Pause all requests for now (keeps your settings)</span>
          </label>
        </>
      )}

      <div className="cc-nav">
        {initial.purposes.length > 0 && <button type="button" className="button button-light" disabled={pending} onClick={() => save({ ...v, purposes: [] })}>Stop all requests</button>}
        <button type="submit" className="button button-red" disabled={pending}>{pending ? <><Loader2 size={16} className="spin" aria-hidden="true" />Saving…</> : "Save preferences"}</button>
      </div>
      {msg && <p className={msg.ok ? "cc-banner" : "form-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
    </form>
  );
}
