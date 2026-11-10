"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { changeEventStatusAction, saveEventAction, type EventActionResult } from "@/app/admin/events/actions";
import type { EventFormValues } from "@/lib/events/input";
import QuestionsBuilder, { type QuestionDraft } from "./QuestionsBuilder";
import { EVENT_CATEGORIES, type EventStatus } from "@/lib/events/types";

interface ChapterOption { id: string; name: string }

interface Props {
  eventId: string | null;
  /** The version loaded into the form; saving fails if someone else changed the event since. */
  sequence: number | null;
  initial: EventFormValues;
  chapters: ChapterOption[];
  allowNoChapter: boolean;
  /** Razorpay is set up on this server, so a price can be set. */
  paymentsReady?: boolean;
}

type FieldName = keyof EventFormValues;

function useRun() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<EventActionResult | null>(null);
  const run = (fn: () => Promise<EventActionResult>, after?: (r: EventActionResult) => void) =>
    start(async () => {
      try {
        const r = await fn();
        setResult(r);
        after?.(r);
      } catch {
        setResult({ ok: false, message: "Something went wrong. Nothing was changed." });
      }
    });
  return { pending, result, run };
}

const ERROR_ID = "ev-form-error";

function Message({ result, id }: { result: EventActionResult | null; id?: string }) {
  if (!result) return null;
  return result.ok
    ? <p className="cc-banner" role="status">{result.message}</p>
    : <p className="form-banner" role="alert" id={id}><AlertCircle size={16} aria-hidden="true" />{result.message}</p>;
}

/** Field names from the server mapped to the control that should take focus. */
const FOCUS_TARGET: Record<string, string> = {
  addressVisibility: "ev-vis-confirmed",
  questions: "ev-q-0-label",
  registrationMode: "ev-reg-closed",
  visibility: "ev-who-public",
};

/** The organizer form for creating and editing an event. The server validates everything again. */
export default function EventEditor({ eventId, sequence, initial, chapters, allowNoChapter, paymentsReady = false }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<EventFormValues>(initial);
  const [hostsText, setHostsText] = useState(initial.hosts.join("\n"));
  const [version, setVersion] = useState(sequence);
  const { pending, result, run } = useRun();
  const errorField = result && !result.ok ? result.field ?? null : null;

  // Move focus to the field the server rejected, so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (!errorField) return;
    const [field, index] = errorField.split(".");
    const id = field === "questions" && index ? `ev-q-${index}-label` : FOCUS_TARGET[field] ?? `ev-${field}`;
    const target = document.getElementById(id);
    target?.focus();
  }, [errorField, result]);

  const set = <K extends FieldName>(key: K, value: EventFormValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const [questions, setQuestions] = useState<QuestionDraft[]>((initial.questions ?? []).map((q) => ({ id: q.id ?? "", label: q.label, kind: q.kind, options: q.options ?? [], required: q.required ?? false })));
  const asksHere = values.registrationMode === "open" || values.registrationMode === "approval";

  const text = (key: Exclude<FieldName, "hosts" | "questions">) => ({
    id: `ev-${key}`,
    value: values[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key, e.target.value as never),
    "aria-invalid": errorField === key ? true : undefined,
    "aria-describedby": errorField === key ? ERROR_ID : undefined,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: EventFormValues = {
      ...values,
      hosts: hostsText.split("\n").map((h) => h.trim()).filter(Boolean),
      questions: questions.map((q) => ({ ...q, options: q.options.map((o) => o.trim()).filter(Boolean) })),
    };
    run(() => saveEventAction(eventId, payload, version), (r) => {
      if (!r.ok) return;
      if (eventId === null && r.id) router.push(`/admin/events/${r.id}`);
      else {
        if (r.sequence !== undefined) setVersion(r.sequence);
        // Take the saved questions (with their new ids), so a second save updates them in place.
        if (r.questions) setQuestions(r.questions.map((q) => ({ id: q.id, label: q.label, kind: q.kind, options: q.options, required: q.required })));
        router.refresh();
      }
    });
  };

  return (
    <form className="mentor-form event-form" onSubmit={submit} noValidate>
      <div className="form-row-2">
        <label className="form-field" htmlFor="ev-title">Title<input type="text" maxLength={160} required {...text("title")} /></label>
        <label className="form-field" htmlFor="ev-category">Format
          <select {...text("category")}>
            {Object.entries(EVENT_CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      <label className="form-field" htmlFor="ev-summary">One-line summary <small>Shown on the calendar and in calendar invites.</small>
        <input type="text" maxLength={300} required {...text("summary")} />
      </label>

      <label className="form-field" htmlFor="ev-description">Description <small>Optional. Plain text; leave a blank line between paragraphs.</small>
        <textarea maxLength={8000} rows={7} {...text("description")} />
      </label>

      <div className="event-form-times">
        <label className="form-field" htmlFor="ev-date">Date<input type="date" required {...text("date")} /></label>
        <label className="form-field" htmlFor="ev-start">Starts (IST)<input type="time" required {...text("start")} /></label>
        <label className="form-field" htmlFor="ev-end">Ends (IST) <small>Optional. Same day; for events past midnight, leave it blank.</small><input type="time" {...text("end")} /></label>
      </div>

      <label className="form-field" htmlFor="ev-chapterId">Chapter
        <select {...text("chapterId")}>
          {allowNoChapter && <option value="">Network-wide (no chapter)</option>}
          {chapters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>

      <fieldset className="choice-group">
        <legend>Venue</legend>
        <div className="form-row-2">
          <label className="form-field" htmlFor="ev-area">Area <small>Always public, e.g. HSR Layout</small><input type="text" maxLength={120} required {...text("area")} /></label>
          <label className="form-field" htmlFor="ev-venueName">Venue name <small>Optional</small><input type="text" maxLength={160} {...text("venueName")} /></label>
        </div>
        <label className="form-field" htmlFor="ev-venueAddress">Street address <small>Optional</small><input type="text" maxLength={300} {...text("venueAddress")} /></label>
        <label className="form-field" htmlFor="ev-mapsUrl">Google Maps link <small>Optional. Paste the share link from Google Maps; otherwise one is made from the address.</small>
          <input type="url" maxLength={500} placeholder="https://maps.app.goo.gl/…" {...text("mapsUrl")} />
        </label>
        <div className="choice-grid" role="radiogroup" aria-label="Who sees the venue">
          <label className="choice"><input id="ev-vis-confirmed" type="radio" name="addressVisibility" checked={values.addressVisibility === "confirmed"} onChange={() => set("addressVisibility", "confirmed")} />Only the area, until guests are confirmed</label>
          <label className="choice"><input type="radio" name="addressVisibility" checked={values.addressVisibility === "public"} onChange={() => set("addressVisibility", "public")} />Show the venue and address to everyone</label>
        </div>
      </fieldset>

      <fieldset className="choice-group">
        <legend>Registration</legend>
        <div className="choice-grid">
          <label className="choice"><input id="ev-reg-closed" type="radio" name="registrationMode" checked={values.registrationMode === "closed"} onChange={() => set("registrationMode", "closed")} />Not open yet</label>
          <label className="choice"><input type="radio" name="registrationMode" checked={values.registrationMode === "open"} onChange={() => set("registrationMode", "open")} />Open: confirmed straight away</label>
          <label className="choice"><input type="radio" name="registrationMode" checked={values.registrationMode === "approval"} onChange={() => set("registrationMode", "approval")} />Organizers approve each person</label>
          <label className="choice"><input type="radio" name="registrationMode" checked={values.registrationMode === "external"} onChange={() => set("registrationMode", "external")} />Register through an outside link</label>
        </div>
        {values.registrationMode === "external" && (
          <label className="form-field" htmlFor="ev-rsvpUrl">Registration link<input type="url" maxLength={500} placeholder="https://" {...text("rsvpUrl")} /></label>
        )}
        <label className="form-field" htmlFor="ev-capacity">Capacity <small>Optional. When it&rsquo;s full, new sign-ups join a waitlist and move up automatically if someone cancels.</small>
          <input type="number" min={1} max={5000} inputMode="numeric" {...text("capacity")} />
        </label>
        {asksHere && (
          <div className="event-form-times">
            <label className="form-field" htmlFor="ev-price">Ticket price (₹) <small>{paymentsReady ? "Blank or 0 for a free event. Paid through Razorpay." : "Paid tickets need Razorpay set up on the server."}</small>
              <input type="text" inputMode="decimal" placeholder="Free" disabled={!paymentsReady && !values.price} {...text("price")} />
            </label>
            {(values.price ?? "").trim() !== "" && (values.price ?? "").trim() !== "0" && (
              <label className="form-field event-form-wide" htmlFor="ev-refundCutoffHours">When a guest cancels <small>If you cancel the event or remove someone, they always get a full refund.</small>
                <select {...text("refundCutoffHours")}>
                  <option value="choose">Choose a refund rule</option>
                  <option value="">No refund</option>
                  <option value="24">Full refund up to 24 hours before</option>
                  <option value="48">Full refund up to 48 hours before</option>
                  <option value="72">Full refund up to 3 days before</option>
                  <option value="168">Full refund up to 7 days before</option>
                  <option value="0">Full refund until the event starts</option>
                </select>
              </label>
            )}
          </div>
        )}
        {asksHere && (
          <div className="form-field">
            <span>Questions for guests <small>Optional, up to five. Only organizers see the answers. Once someone has answered, a question&rsquo;s type and existing choices stay fixed.</small></span>
            <QuestionsBuilder value={questions} onChange={setQuestions} />
          </div>
        )}
      </fieldset>

      <fieldset className="choice-group">
        <legend>Who can see it</legend>
        <div className="choice-grid">
          <label className="choice"><input id="ev-who-public" type="radio" name="visibility" checked={values.visibility === "public"} onChange={() => set("visibility", "public")} />Everyone</label>
          <label className="choice"><input type="radio" name="visibility" checked={values.visibility === "members"} onChange={() => set("visibility", "members")} />Active members only</label>
        </div>
      </fieldset>

      <label className="form-field" htmlFor="ev-hosts">Hosts <small>One name per line, up to 6. Shown on the event page.</small>
        <textarea id="ev-hosts" rows={3} value={hostsText} onChange={(e) => setHostsText(e.target.value)} aria-invalid={errorField?.startsWith("hosts") ? true : undefined} aria-describedby={errorField?.startsWith("hosts") ? ERROR_ID : undefined} />
      </label>

      <Message result={result} id={ERROR_ID} />
      <button type="submit" className="button button-red form-submit" disabled={pending}>
        {pending && <Loader2 size={16} className="spin" aria-hidden="true" />}{eventId === null ? "Save as draft" : "Save changes"}
      </button>
    </form>
  );
}

const STATUS_BUTTONS: Record<EventStatus, { change: string; label: string; confirm?: string; tone: string }[]> = {
  draft: [{ change: "publish", label: "Publish", tone: "button-red" }],
  published: [
    { change: "unpublish", label: "Move back to draft", tone: "button-light", confirm: "Hide this event from the public calendar?" },
    { change: "cancel", label: "Cancel event", tone: "button-light", confirm: "Cancel this event? It stays listed, marked as cancelled, and can't be undone here." },
  ],
  cancelled: [],
};

/** Publish, unpublish and cancel, with a confirmation for anything that affects guests. */
export function EventStatusControls({ eventId, status }: { eventId: string; status: EventStatus }) {
  const router = useRouter();
  const { pending, result, run } = useRun();
  const buttons = STATUS_BUTTONS[status];
  if (buttons.length === 0) return <p className="cc-note">This event is cancelled. Create a new event to reschedule it.</p>;
  return (
    <div className="event-status-controls">
      {buttons.map((b) => (
        <button
          key={b.change}
          type="button"
          className={`button ${b.tone}`}
          disabled={pending}
          onClick={() => {
            if (b.confirm && !window.confirm(b.confirm)) return;
            run(() => changeEventStatusAction(eventId, b.change), (r) => r.ok && router.refresh());
          }}
        >
          {b.label}
        </button>
      ))}
      <Message result={result} />
    </div>
  );
}
