"use client";

import { useState, useTransition } from "react";
import { grantPremiumAction, resolveRequestAction, revokePremiumAction, visibilityAction, type AdminActionResult } from "@/app/admin/startups/actions";

function useRun() {
  const [pending, start] = useTransition();
  const [r, setR] = useState<AdminActionResult | null>(null);
  const run = (fn: () => Promise<AdminActionResult>) => start(async () => {
    try { setR(await fn()); } catch { setR({ ok: false, message: "Something went wrong. Nothing was changed." }); }
  });
  return { pending, r, run };
}

const Msg = ({ r }: { r: AdminActionResult | null }) => (r ? <p className={r.ok ? "cc-banner" : "form-error"} role={r.ok ? "status" : "alert"}>{r.message}</p> : null);

export function GrantPremiumForm() {
  const [email, setEmail] = useState("");
  const [months, setMonths] = useState("12");
  const [note, setNote] = useState("");
  const { pending, r, run } = useRun();
  return (
    <form className="cc-filters" onSubmit={(e) => { e.preventDefault(); run(() => grantPremiumAction(email, months, note)); }}>
      <label>Member&rsquo;s sign-in email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="founder@company.com" /></label>
      <label>Length<select value={months} onChange={(e) => setMonths(e.target.value)}><option value="3">3 months</option><option value="6">6 months</option><option value="12">12 months</option><option value="none">No end date</option></select></label>
      <label>Note (optional)<input type="text" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. pilot cohort" /></label>
      <button type="submit" className="button button-red" disabled={pending}>Grant Premium</button>
      <Msg r={r} />
    </form>
  );
}

export function RevokeButton({ planId, name }: { planId: string; name: string }) {
  const { pending, r, run } = useRun();
  if (r?.ok) return <span className="cc-flag">Revoked</span>;
  return (
    <>
      <button type="button" className="text-button" disabled={pending} onClick={() => { if (window.confirm(`Revoke Premium for ${name}?`)) run(() => revokePremiumAction(planId)); }}>Revoke</button>
      {r && !r.ok && <span className="form-error">{r.message}</span>}
    </>
  );
}

export function VisibilityForm() {
  const [slug, setSlug] = useState("");
  const [reason, setReason] = useState("");
  const { pending, r, run } = useRun();
  return (
    <form className="cc-filters" onSubmit={(e) => e.preventDefault()}>
      <label>Startup address (the part after /member/startups/)<input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="acme-labs" /></label>
      <label>Reason (needed to hide)<input type="text" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Founder asked to be removed" /></label>
      <button type="button" className="button button-red" disabled={pending || !slug} onClick={() => run(() => visibilityAction(slug, "hidden", reason))}>Hide</button>
      <button type="button" className="button button-light" disabled={pending || !slug} onClick={() => run(() => visibilityAction(slug, "listed", ""))}>List again</button>
      <Msg r={r} />
    </form>
  );
}

export function RequestActions({ id, slug, kind }: { id: string; slug: string; kind: string }) {
  const { pending, r, run } = useRun();
  if (r?.ok) return <span className="cc-flag is-ok">{r.message}</span>;
  return (
    <div className="cc-actions">
      {kind === "remove" && (
        <button type="button" className="button button-red" disabled={pending} onClick={() => run(async () => {
          const hidden = await visibilityAction(slug, "hidden", "Removal requested by the startup");
          return hidden.ok ? resolveRequestAction(id, "done") : hidden;
        })}>Hide and resolve</button>
      )}
      <button type="button" className="button button-light" disabled={pending} onClick={() => run(() => resolveRequestAction(id, "done"))}>Mark done</button>
      <button type="button" className="text-button" disabled={pending} onClick={() => run(() => resolveRequestAction(id, "rejected"))}>Reject</button>
      {r && !r.ok && <span className="form-error">{r.message}</span>}
    </div>
  );
}
