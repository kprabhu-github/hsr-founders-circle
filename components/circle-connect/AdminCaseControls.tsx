"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import type { CaseIntro } from "@/lib/circle-connect/admin";
import type { Readiness } from "@/lib/circle-connect/assessment";
import { READINESS_LABEL } from "@/lib/circle-connect/assessment";
import { PURPOSE_LABEL, STATUS_LABEL } from "@/lib/circle-connect/states";
import { closeAction, inviteAction, reviewAction, suggestAction, triageAction, type AdminResult } from "@/app/admin/customer-growth/actions";

function useAdmin() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<AdminResult | null>(null);
  const run = (fn: () => Promise<AdminResult>) => start(async () => {
    try { setResult(await fn()); } catch { setResult({ ok: false, message: "Something went wrong. Nothing was changed." }); }
  });
  return { pending, result, run };
}

function Msg({ r }: { r: AdminResult | null }) {
  if (!r) return null;
  return <p className={r.ok ? "cc-banner" : "form-error"} role={r.ok ? "status" : "alert"}>{r.ok ? r.message : r.message}</p>;
}

const TRIAGE: [string, string][] = [["new", "New"], ["needs_info", "Needs info"], ["qualified", "Qualified"], ["referred", "Referred to mentor or event"], ["closed", "Closed"]];

export function TriagePanel({ profileId, triage, readiness, assignedToMe, note }: { profileId: string; triage: string; readiness: Readiness | null; assignedToMe: boolean; note: string }) {
  const [t, setT] = useState(triage);
  const [r, setR] = useState<string>(readiness ?? "");
  const [reason, setReason] = useState("");
  const [n, setN] = useState(note);
  const { pending, result, run } = useAdmin();
  const changingReadiness = r !== (readiness ?? "");

  return (
    <form className="cc-form" onSubmit={(e) => {
      e.preventDefault();
      run(() => triageAction(profileId, { triage: t !== triage ? t : undefined, readiness: changingReadiness ? r : undefined, overrideReason: reason, note: n !== note ? n : undefined }));
    }}>
      <div className="tool-field-row">
        <label className="cc-field"><span className="cc-label">Triage</span><select value={t} onChange={(e) => setT(e.target.value)}>{TRIAGE.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="cc-field"><span className="cc-label">Readiness</span><select value={r} onChange={(e) => setR(e.target.value)}>{Object.entries(READINESS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
      </div>
      {changingReadiness && (
        <label className="cc-field"><span className="cc-label">Why are you changing readiness? <span className="required-mark" aria-hidden="true">*</span></span><small>Kept in the audit trail. Payment never changes readiness.</small>
          <textarea rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} required />
        </label>
      )}
      <label className="cc-field"><span className="cc-label">Operator note</span><small>Operators only. Never shown to the founder.</small>
        <textarea rows={3} maxLength={4000} value={n} onChange={(e) => setN(e.target.value)} />
      </label>
      <div className="cc-actions">
        <button type="submit" className="button button-red" disabled={pending}>{pending && <Loader2 size={15} className="spin" aria-hidden="true" />}Save</button>
        {assignedToMe
          ? <button type="button" className="button button-light" disabled={pending} onClick={() => run(() => triageAction(profileId, { unassign: true }))}>Unassign me</button>
          : <button type="button" className="button button-light" disabled={pending} onClick={() => run(() => triageAction(profileId, { assignToMe: true }))}>Assign to me</button>}
      </div>
      <Msg r={result} />
    </form>
  );
}

export function SuggestButton({ profileId, candidateId, purpose, disabled }: { profileId: string; candidateId: string; purpose: string; disabled?: boolean }) {
  const { pending, result, run } = useAdmin();
  if (result?.ok) return <span className="cc-flag is-ok">Suggested</span>;
  return (
    <>
      <button type="button" className="button button-light" disabled={pending || disabled} onClick={() => run(() => suggestAction(profileId, candidateId, purpose))}>Suggest to founder</button>
      {result && !result.ok && <span className="form-error">{result.message}</span>}
    </>
  );
}

export function OperatorIntroCard({ profileId, founderName, intro }: { profileId: string; founderName: string; intro: CaseIntro }) {
  const template = `${founderName} would like ${intro.goal.charAt(0).toLowerCase()}${intro.goal.slice(1)} They asked for you because: ${intro.whyThisPerson} You can accept, ask a question or decline; nothing is shared unless you accept.`;
  const [text, setText] = useState(intro.invitationText ?? template);
  const [reason, setReason] = useState("");
  const { pending, result, run } = useAdmin();
  const canInvite = intro.status === "submitted" || intro.status === "under_review";
  const canClose = !["declined", "expired", "withdrawn", "closed", "accepted"].includes(intro.status);

  return (
    <article className="cc-item">
      <div className="cc-item-head"><span className="cc-purpose">{PURPOSE_LABEL[intro.purpose]} · {intro.recipientName}</span><span className={`cc-status is-${intro.status}`}>{STATUS_LABEL[intro.status]}</span></div>
      <p><strong>Ask:</strong> {intro.goal}</p>
      <p><strong>Why this person:</strong> {intro.whyThisPerson}</p>
      {intro.note && <p><strong>Note:</strong> {intro.note}</p>}
      {intro.clarificationQuestion && <p><strong>Recipient asked:</strong> {intro.clarificationQuestion}{intro.clarificationAnswer && <><br /><strong>Founder answered:</strong> {intro.clarificationAnswer}</>}</p>}
      {intro.declineNote && <p className="cc-note"><strong>Private decline note:</strong> {intro.declineNote}</p>}
      {canInvite && (
        <div className="cc-form">
          <label className="cc-field"><span className="cc-label">Invitation the recipient will read</span><small>Minimal: who, what and why. No contact details. Eligibility is re-checked when you send.</small>
            <textarea rows={4} maxLength={1200} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <div className="cc-actions">
            {intro.status === "submitted" && <button type="button" className="button button-light" disabled={pending} onClick={() => run(() => reviewAction(profileId, intro.id))}>Start review</button>}
            <button type="button" className="button button-red" disabled={pending} onClick={() => run(() => inviteAction(profileId, intro.id, text))}>Send invitation</button>
          </div>
        </div>
      )}
      {canClose && (
        <details className="cc-outcome">
          <summary>Close this request</summary>
          <div className="cc-form">
            <label className="cc-field"><span className="cc-label">Reason (kept in the audit trail)</span><input type="text" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
            <button type="button" className="button button-light" disabled={pending} onClick={() => run(() => closeAction(profileId, intro.id, reason))}>Close request</button>
          </div>
        </details>
      )}
      <Msg r={result} />
    </article>
  );
}
