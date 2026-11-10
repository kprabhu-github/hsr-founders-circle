"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Send } from "lucide-react";
import { approveAnnouncementAction, discardAnnouncementAction, draftAnnouncementAction, type EventActionResult } from "@/app/admin/events/actions";

export interface AnnouncementView {
  id: string;
  subject: string;
  body: string;
  audience: "confirmed" | "confirmed_waitlisted";
  status: "draft" | "sent" | "discarded";
  createdBy: string;
  createdByName: string;
  approvedByName: string | null;
  sentCount: number;
  when: string;
}

interface Props {
  eventId: string;
  meId: string;
  emailReady: boolean;
  optedIn: { confirmed: number; waitlisted: number };
  items: AnnouncementView[];
}

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<EventActionResult | null>(null);
  const run = (fn: () => Promise<EventActionResult>, onOk?: () => void) => start(async () => {
    try {
      const r = await fn();
      setResult(r);
      if (r.ok) { onOk?.(); router.refresh(); }
    } catch {
      setResult({ ok: false, message: "Something went wrong. Nothing was sent." });
    }
  });
  return { pending, result, run };
}

const Msg = ({ r }: { r: EventActionResult | null }) => (r ? (r.ok ? <p className="cc-banner" role="status">{r.message}</p> : <p className="form-banner" role="alert"><AlertCircle size={16} aria-hidden="true" />{r.message}</p>) : null);

/** Draft a message to guests; a different organizer approves and sends it. */
export default function AnnouncementPanel({ eventId, meId, emailReady, optedIn, items }: Props) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<"confirmed" | "confirmed_waitlisted">("confirmed");
  const draft = useRun();
  const act = useRun();
  const reach = audience === "confirmed" ? optedIn.confirmed : optedIn.confirmed + optedIn.waitlisted;

  return (
    <div className="announce">
      {!emailReady && <p className="cc-note">Email isn&rsquo;t set up on this server yet. You can write drafts, but nothing can be sent until it is.</p>}
      <form className="mentor-form announce-form" onSubmit={(e) => { e.preventDefault(); draft.run(() => draftAnnouncementAction(eventId, subject, body, audience), () => { setSubject(""); setBody(""); }); }}>
        <label className="form-field" htmlFor="ann-subject">Subject<input id="ann-subject" type="text" maxLength={150} value={subject} onChange={(e) => setSubject(e.target.value)} required /></label>
        <label className="form-field" htmlFor="ann-body">Message <small>Plain text. Guests see it below a greeting, with the event details.</small>
          <textarea id="ann-body" rows={5} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} required />
        </label>
        <fieldset className="choice-group">
          <legend>Send to <small>Only guests who asked for updates when they registered.</small></legend>
          <div className="choice-grid">
            <label className="choice"><input type="radio" name="ann-audience" checked={audience === "confirmed"} onChange={() => setAudience("confirmed")} />Confirmed guests ({optedIn.confirmed})</label>
            <label className="choice"><input type="radio" name="ann-audience" checked={audience === "confirmed_waitlisted"} onChange={() => setAudience("confirmed_waitlisted")} />Confirmed and waitlist ({optedIn.confirmed + optedIn.waitlisted})</label>
          </div>
        </fieldset>
        <Msg r={draft.result} />
        <button type="submit" className="button button-light" disabled={draft.pending}>Save draft for approval{reach === 0 ? " (no one to send to yet)" : ""}</button>
      </form>

      {items.length > 0 && (
        <div className="cc-list announce-list">
          <Msg r={act.result} />
          {items.map((a) => (
            <article key={a.id} className="cc-item">
              <div className="cc-item-head">
                <span className="cc-purpose">{a.status === "sent" ? `Sent ${a.when} · ${a.sentCount} guest${a.sentCount === 1 ? "" : "s"} · approved by ${a.approvedByName ?? "an organizer"}` : `Draft by ${a.createdByName} · ${a.when}`}</span>
                <span className={`cc-status is-${a.status === "sent" ? "intro_sent" : "awaiting_recipient"}`}>{a.status === "sent" ? "Sent" : "Needs approval"}</span>
              </div>
              <h3 className="my-event-title">{a.subject}</h3>
              <p className="announce-body">{a.body}</p>
              {a.status === "draft" && (
                <div className="guest-actions">
                  {a.createdBy === meId
                    ? <span className="field-hint">Another organizer needs to approve this.</span>
                    : <button type="button" className="button button-red guest-action" disabled={act.pending || !emailReady} onClick={() => { if (window.confirm(`Send "${a.subject}" now?`)) act.run(() => approveAnnouncementAction(eventId, a.id)); }}><Send size={14} aria-hidden="true" /> Approve and send</button>}
                  <button type="button" className="text-button" disabled={act.pending} onClick={() => act.run(() => discardAnnouncementAction(eventId, a.id))}>Discard</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
