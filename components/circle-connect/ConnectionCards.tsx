"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Check, Loader2, Mail, MessageCircleQuestion, Send } from "lucide-react";
import type { MemberIntro, Suggestion } from "@/lib/circle-connect/intros";
import { FOUNDER_OPEN, PURPOSE_LABEL, STATUS_LABEL } from "@/lib/circle-connect/states";
import { answerClarificationAction, conversationAction, outcomeAction, requestIntroAction, respondAction, withdrawAction, type ActionResult } from "@/app/member/customer-growth/actions";

// AI or member text is rendered as plain React text (escaped). Never as HTML.

function useAction() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const run = (fn: () => Promise<ActionResult>) => start(async () => {
    try { setResult(await fn()); } catch { setResult({ ok: false, message: "Something went wrong. Nothing was changed; please try again." }); }
  });
  return { pending, result, run };
}

function Feedback({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  if (!result.ok) return <p className="form-error" role="alert">{result.message}</p>;
  return result.message ? <p className="cc-banner" role="status"><Check size={16} aria-hidden="true" />{result.message}</p> : null;
}

// Labels read from the viewer's side: the recipient is the one being waited on.
const RECIPIENT_LABEL: Partial<Record<MemberIntro["status"], string>> = { awaiting_recipient: "Waiting for your reply", clarification_requested: "You asked a question" };

function Status({ status, role = "founder" }: { status: MemberIntro["status"]; role?: MemberIntro["role"] }) {
  return <span className={`cc-status is-${status}`}>{(role === "recipient" && RECIPIENT_LABEL[status]) || STATUS_LABEL[status]}</span>;
}

function TextArea({ id, label, hint, value, onChange, max, required }: { id: string; label: string; hint?: string; value: string; onChange: (v: string) => void; max: number; required?: boolean }) {
  return (
    <div className="cc-field">
      <label htmlFor={id}><span className="cc-label">{label}{required && <span className="required-mark" aria-hidden="true"> *</span>}</span>{hint && <small>{hint}</small>}</label>
      <textarea id={id} rows={2} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} required={required} />
    </div>
  );
}

// ------------------------------------------------------------- suggestions (founder)

export function SuggestionCard({ s, canRequest }: { s: Suggestion; canRequest: boolean }) {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState("");
  const [why, setWhy] = useState("");
  const [note, setNote] = useState("");
  const [share, setShare] = useState(false);
  const { pending, result, run } = useAction();
  const submit = (e: FormEvent) => { e.preventDefault(); run(() => requestIntroAction(s.id, { goal, why, note, shareEmail: share })); };

  return (
    <article className="cc-item">
      <div className="cc-item-head"><span className="cc-purpose">{PURPOSE_LABEL[s.purpose]}</span>{s.industries.length > 0 && <span className="cc-item-meta">{s.industries.join(" · ")}</span>}</div>
      <p className="cc-quote">{s.helpNote || "Has offered to help founders like you."}</p>
      {s.reasons.length > 0 && <ul className="cc-reasons">{s.reasons.map((r) => <li key={r}>{r}</li>)}</ul>}
      <p className="cc-note">Their name and contact stay private until they accept your request.</p>
      {result?.ok ? <Feedback result={result} /> : !open ? (
        <button type="button" className="button button-red" disabled={!canRequest} onClick={() => setOpen(true)}>Request an introduction</button>
      ) : (
        <form className="cc-form" onSubmit={submit}>
          <TextArea id={`goal-${s.id}`} label="What would you like from the conversation?" hint="One clear ask." value={goal} onChange={setGoal} max={300} required />
          <TextArea id={`why-${s.id}`} label="Why this person?" value={why} onChange={setWhy} max={500} required />
          <TextArea id={`note-${s.id}`} label="Anything else they should know? (optional)" value={note} onChange={setNote} max={500} />
          <label className="consent-check"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} /><span>If they accept, share my email with them so we can talk.</span></label>
          <div className="cc-nav">
            <button type="button" className="button button-light" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="button button-red" disabled={pending}>{pending ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}Send for review</button>
          </div>
          <Feedback result={result} />
        </form>
      )}
    </article>
  );
}

// ------------------------------------------------------------- after introduction (both)

function Contact({ intro }: { intro: MemberIntro }) {
  if (!intro.otherParty?.email) return null;
  return (
    <div className="cc-contact">
      <Mail size={16} aria-hidden="true" />
      <span>{intro.role === "founder" ? <><strong>{intro.otherParty.name}</strong> accepted your request.</> : <>You&rsquo;re introduced to <strong>{intro.otherParty.name}</strong>.</>} Email: <a href={`mailto:${intro.otherParty.email}`}>{intro.otherParty.email}</a></span>
    </div>
  );
}

function ConversationButtons({ intro }: { intro: MemberIntro }) {
  const { pending, result, run } = useAction();
  const next: { to: string; label: string }[] =
    intro.status === "intro_sent" ? [{ to: "conversation_scheduled", label: "We've scheduled a call" }, { to: "conversation_completed", label: "We've spoken" }, { to: "closed", label: "Close" }]
    : intro.status === "conversation_scheduled" ? [{ to: "conversation_completed", label: "We've spoken" }, { to: "closed", label: "Close" }]
    : intro.status === "conversation_completed" ? [{ to: "closed", label: "Close" }] : [];
  if (!next.length) return null;
  return (
    <div className="cc-actions">
      {next.map((n) => <button key={n.to} type="button" className="button button-light" disabled={pending} onClick={() => run(() => conversationAction(intro.id, n.to))}>{n.label}</button>)}
      <Feedback result={result} />
    </div>
  );
}

function Radio({ name, legend, value, onChange, options }: { name: string; legend: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <fieldset className="cc-inline-choice">
      <legend>{legend}</legend>
      {options.map(([k, l]) => <label key={k}><input type="radio" name={name} value={k} checked={value === k} onChange={() => onChange(k)} />{l}</label>)}
    </fieldset>
  );
}

function OutcomeForm({ intro }: { intro: MemberIntro }) {
  const [v, setV] = useState({ relevant: "", spoke: "", helpful: "", nextStep: "", opportunity: "", sale: "", comment: "" });
  const { pending, result, run } = useAction();
  const set = (k: keyof typeof v) => (x: string) => setV((s) => ({ ...s, [k]: x }));
  if (result?.ok || intro.myOutcome) return <p className="cc-note"><Check size={14} aria-hidden="true" /> Thanks for your feedback.</p>;
  return (
    <details className="cc-outcome">
      <summary>How did it go? (optional, 30 seconds)</summary>
      <form className="cc-form" onSubmit={(e) => { e.preventDefault(); run(() => outcomeAction(intro.id, { ...v, helpful: v.helpful ? Number(v.helpful) : undefined, sale: v.sale === "yes" ? true : v.sale === "no" ? false : undefined })); }}>
        <Radio name={`rel-${intro.id}`} legend="Was the introduction relevant?" value={v.relevant} onChange={set("relevant")} options={[["yes", "Yes"], ["no", "No"], ["not_sure", "Not sure"]]} />
        <Radio name={`spk-${intro.id}`} legend="Did you speak?" value={v.spoke} onChange={set("spoke")} options={[["yes", "Yes"], ["no", "No"], ["pending", "Not yet"]]} />
        <Radio name={`hlp-${intro.id}`} legend="How helpful was it?" value={v.helpful} onChange={set("helpful")} options={[["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]]} />
        <Radio name={`nxt-${intro.id}`} legend="Next step?" value={v.nextStep} onChange={set("nextStep")} options={[["follow_up", "Follow-up planned"], ["not_now", "Not now"], ["closed", "Done"]]} />
        <Radio name={`opp-${intro.id}`} legend="Did an opportunity come out of it?" value={v.opportunity} onChange={set("opportunity")} options={[["yes", "Yes"], ["no", "No"], ["too_early", "Too early"]]} />
        {intro.role === "founder" && <Radio name={`sale-${intro.id}`} legend="Did it lead to a sale? (self-reported, never shared)" value={v.sale} onChange={set("sale")} options={[["yes", "Yes"], ["no", "No"]]} />}
        <TextArea id={`cmt-${intro.id}`} label="Anything else? (optional)" value={v.comment} onChange={set("comment")} max={500} />
        <button type="submit" className="button button-light" disabled={pending}>Send feedback</button>
        <Feedback result={result} />
      </form>
    </details>
  );
}

// ------------------------------------------------------------- my requests (founder)

export function RequestCard({ intro }: { intro: MemberIntro }) {
  const [answer, setAnswer] = useState("");
  const { pending, result, run } = useAction();
  const open = FOUNDER_OPEN.includes(intro.status);
  return (
    <article className="cc-item">
      <div className="cc-item-head"><span className="cc-purpose">{PURPOSE_LABEL[intro.purpose]}</span><Status status={intro.status} /></div>
      <p><strong>Your ask:</strong> {intro.goal}</p>
      {intro.status === "submitted" || intro.status === "under_review" ? <p className="cc-note">An operator is reviewing your request before anything reaches them.</p> : null}
      {intro.status === "awaiting_recipient" && intro.expiresAt && <p className="cc-note">Waiting for their reply until {new Date(intro.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}.</p>}
      {intro.status === "declined" && <p className="cc-note">They&rsquo;ve decided not to take this one. That&rsquo;s normal; ask your operator about other options.</p>}
      {intro.status === "expired" && <p className="cc-note">No reply in time, so this request closed. Nothing was shared.</p>}
      {intro.status === "clarification_requested" && (
        <form className="cc-form" onSubmit={(e) => { e.preventDefault(); run(() => answerClarificationAction(intro.id, answer)); }}>
          <p className="cc-question"><MessageCircleQuestion size={16} aria-hidden="true" /><span><strong>They asked:</strong> {intro.clarificationQuestion}</span></p>
          <TextArea id={`ans-${intro.id}`} label="Your answer" value={answer} onChange={setAnswer} max={500} required />
          <button type="submit" className="button button-red" disabled={pending}>Send answer</button>
        </form>
      )}
      <Contact intro={intro} />
      <ConversationButtons intro={intro} />
      {intro.otherParty?.email && <OutcomeForm intro={intro} />}
      {open && <button type="button" className="text-button" disabled={pending} onClick={() => { if (window.confirm("Withdraw this request?")) run(() => withdrawAction(intro.id)); }}>Withdraw request</button>}
      <Feedback result={result} />
    </article>
  );
}

// ------------------------------------------------------------- invitations (recipient)

export function InvitationCard({ intro }: { intro: MemberIntro }) {
  const [mode, setMode] = useState<"idle" | "accept" | "clarify" | "decline">("idle");
  const [share, setShare] = useState(false);
  const [question, setQuestion] = useState("");
  const [note, setNote] = useState("");
  const [block, setBlock] = useState(false);
  const { pending, result, run } = useAction();
  const waiting = intro.status === "awaiting_recipient";
  const panel = (children: ReactNode) => <div className="cc-form">{children}</div>;

  return (
    <article className="cc-item cc-invitation">
      <div className="cc-item-head"><span className="cc-purpose">As a {PURPOSE_LABEL[intro.purpose].toLowerCase()}</span><Status status={intro.status} role="recipient" /></div>
      <h3>{intro.otherParty?.name}</h3>
      {intro.otherParty?.offering && <p className="cc-quote">{intro.otherParty.offering}</p>}
      {intro.invitationText && <p>{intro.invitationText}</p>}
      <p><strong>They&rsquo;d like:</strong> {intro.goal}</p>
      {intro.otherParty?.link && <p className="cc-note">Their link (opens a new tab): <a href={intro.otherParty.link} target="_blank" rel="noopener noreferrer nofollow">{intro.otherParty.link}</a></p>}
      {intro.clarificationAnswer && <p className="cc-question"><MessageCircleQuestion size={16} aria-hidden="true" /><span><strong>Their answer:</strong> {intro.clarificationAnswer}</span></p>}
      {intro.status === "clarification_requested" && <p className="cc-note">Waiting for the founder to answer your question.</p>}

      {waiting && !result?.ok && (
        mode === "idle" ? (
          <div className="cc-actions">
            <button type="button" className="button button-red" onClick={() => setMode("accept")}>Accept</button>
            <button type="button" className="button button-light" onClick={() => setMode("clarify")}>Ask a question</button>
            <button type="button" className="button button-light" onClick={() => setMode("decline")}>Decline</button>
            <button type="button" className="text-button" disabled={pending} onClick={() => { if (window.confirm("Decline this and pause all new requests? You can turn requests back on in Helping others.")) run(() => respondAction(intro.id, "mute", {})); }}>Decline and pause requests</button>
          </div>
        ) : mode === "accept" ? panel(<>
          <label className="consent-check"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} /><span>Share my email with {intro.otherParty?.name} so we can arrange to talk.</span></label>
          <div className="cc-nav"><button type="button" className="button button-light" onClick={() => setMode("idle")}>Back</button><button type="button" className="button button-red" disabled={pending || !share} onClick={() => run(() => respondAction(intro.id, "accept", { shareEmail: share }))}>Accept and share my email</button></div>
        </>) : mode === "clarify" ? panel(<>
          <TextArea id={`q-${intro.id}`} label="Your question for the founder" value={question} onChange={setQuestion} max={500} required />
          <div className="cc-nav"><button type="button" className="button button-light" onClick={() => setMode("idle")}>Back</button><button type="button" className="button button-red" disabled={pending} onClick={() => run(() => respondAction(intro.id, "clarify", { question }))}>Send question</button></div>
        </>) : panel(<>
          <TextArea id={`n-${intro.id}`} label="Reason (optional, private to you and operators)" value={note} onChange={setNote} max={500} />
          <label className="consent-check"><input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} /><span>Don&rsquo;t send me requests from this founder again</span></label>
          <div className="cc-nav"><button type="button" className="button button-light" onClick={() => setMode("idle")}>Back</button><button type="button" className="button button-red" disabled={pending} onClick={() => run(() => respondAction(intro.id, "decline", { note, block }))}>Decline</button></div>
        </>)
      )}
      <Contact intro={intro} />
      <ConversationButtons intro={intro} />
      {intro.otherParty?.email && <OutcomeForm intro={intro} />}
      <Feedback result={result} />
    </article>
  );
}
