"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock3, Loader2, UsersRound } from "lucide-react";
import { cancelRegistrationAction, confirmPaymentAction, payAction, registerAction, type RegisterResult } from "@/app/events/actions";

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

/** Loads Razorpay Checkout once, only when someone pays. */
function loadCheckout(): Promise<void> {
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
    const script = existing ?? Object.assign(document.createElement("script"), { src: CHECKOUT_SRC, async: true });
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => { script.remove(); reject(new Error("checkout failed to load")); }, { once: true });
    if (!existing) document.head.appendChild(script);
  });
}
import { ACTIVE_STATUSES, STATUS_LABEL, type Question, type RegistrationStatus } from "@/lib/events/registration";
import { formatTicketCode } from "@/lib/events/checkin";

export interface RegisterCardProps {
  eventId: string;
  slug: string;
  mode: "open" | "approval";
  questions: Question[];
  /** Why this person can't register right now, or null when they can. */
  blockedReason: string | null;
  signedIn: boolean;
  mine: { status: RegistrationStatus; waitlistPosition: number | null; checkedIn?: boolean; holdExpiresAt?: Date | string | null; paymentProcessing?: boolean } | null;
  /** "₹499" for a paid event, null when free. */
  price?: string | null;
  /** Razorpay test keys: say so, so nobody mistakes a test payment for a real one. */
  testPayments?: boolean;
  /** The guest's own QR ticket (server-made SVG) and its code, once confirmed. */
  ticket?: { code: string; svg: string } | null;
  confirmed: number;
  capacity: number | null;
  /** The event has begun: no more cancelling here. */
  started: boolean;
}

const ACTIVE: readonly RegistrationStatus[] = ACTIVE_STATUSES;

function Capacity({ confirmed, capacity }: { confirmed: number; capacity: number | null }) {
  if (capacity === null) return confirmed > 0 ? <p className="event-reg-count"><UsersRound size={15} aria-hidden="true" />{confirmed} going</p> : null;
  const left = Math.max(0, capacity - confirmed);
  return (
    <p className="event-reg-count">
      <UsersRound size={15} aria-hidden="true" />
      {left === 0 ? "Full: new sign-ups join the waitlist" : `${left} of ${capacity} places left`}
    </p>
  );
}

const holdText = (d: Date | string) => new Date(d).toLocaleString("en-IN", { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

function MyStatus({ status, position, holdExpiresAt = null }: { status: RegistrationStatus; position: number | null; holdExpiresAt?: Date | string | null }) {
  const Icon = status === "confirmed" ? CheckCircle2 : Clock3;
  const detail =
    status === "confirmed" ? "Your place is confirmed." :
    status === "pending" ? "An organizer will review your request." :
    status === "awaiting_payment" ? `Your place is held${holdExpiresAt ? ` until ${holdText(holdExpiresAt)} IST` : ""}. Pay to confirm it; after that it goes to the next person.` :
    status === "waitlisted" ? `You're number ${position ?? "?"} on the waitlist. You'll move up automatically if a place opens.` :
    status === "declined" ? "The organizers couldn't offer you a place this time." : "";
  return (
    <div className={`event-reg-status is-${status}`} role="status">
      <Icon size={18} aria-hidden="true" />
      <div><strong>{STATUS_LABEL[status]}</strong>{detail && <span>{detail}</span>}</div>
    </div>
  );
}

/** Register, see your status and cancel. Every rule is enforced again on the server. */
export default function RegisterCard(props: RegisterCardProps) {
  const { eventId, slug, mode, questions, blockedReason, signedIn, mine, confirmed, capacity, started, ticket, price, testPayments } = props;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [updates, setUpdates] = useState(false);
  const [result, setResult] = useState<RegisterResult | { ok: boolean; message: string } | null>(null);

  const errorId = result && !result.ok && "questionId" in result ? result.questionId ?? null : null;

  useEffect(() => {
    if (errorId) document.getElementById(`reg-q-${errorId}`)?.focus();
  }, [errorId, result]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      try {
        const r = await registerAction(eventId, answers, updates);
        setResult(r);
        if (r.ok && r.status === "awaiting_payment") await pay();
        else if (r.ok) router.refresh();
      } catch {
        setResult({ ok: false, message: "Something went wrong. Please try again." });
      }
    });
  };

  /** Opens Razorpay Checkout for the held seat; our server confirms the payment with Razorpay afterwards. */
  const pay = async () => {
    const r = await payAction(eventId);
    if (!r.ok) {
      setResult({ ok: false, message: r.message });
      router.refresh();
      return;
    }
    try {
      await loadCheckout();
    } catch {
      setResult({ ok: false, message: "The payment window couldn't load. Check your connection and try Pay again; your place is still held." });
      router.refresh();
      return;
    }
    const c = r.checkout;
    const Razorpay = (window as unknown as { Razorpay: new (o: Record<string, unknown>) => { open(): void } }).Razorpay;
    new Razorpay({
      key: c.keyId,
      order_id: c.orderId,
      amount: c.amount,
      currency: c.currency,
      name: "Founder Circle",
      description: c.eventTitle,
      prefill: { name: c.name, email: c.email },
      // Close Checkout a minute before the hold ends, so nobody pays for a seat that's just been released.
      timeout: c.timeoutSeconds,
      theme: { color: "#f43138" },
      handler: (response: Record<string, string>) => {
        start(async () => {
          try {
            setResult(await confirmPaymentAction(response));
          } catch {
            setResult({ ok: false, message: "We couldn't confirm the payment from here. If money left your account, your place will be confirmed or refunded automatically." });
          }
          router.refresh();
        });
      },
      modal: { ondismiss: () => router.refresh() },
    }).open();
  };

  const cancel = () => {
    if (!window.confirm("Cancel your registration? If the event is full, your place goes to the next person waiting.")) return;
    start(async () => {
      try {
        const r = await cancelRegistrationAction(eventId);
        setResult(r);
        if (r.ok) router.refresh();
      } catch {
        setResult({ ok: false, message: "Something went wrong. Please try again." });
      }
    });
  };

  const message = result && (
    result.ok
      ? <p className="cc-banner" role="status">{result.message}</p>
      : <p className="form-banner" role="alert" id="reg-error"><AlertCircle size={16} aria-hidden="true" />{result.message}</p>
  );

  if (mine && ACTIVE.includes(mine.status)) {
    return (
      <div className="event-reg-card">
        <MyStatus status={mine.status} position={mine.waitlistPosition} holdExpiresAt={mine.holdExpiresAt ?? null} />
        {mine.status === "awaiting_payment" && mine.paymentProcessing && (
          <p className="field-hint" role="status">We&rsquo;ve received a payment and Razorpay is confirming it. This page updates once it&rsquo;s done; please don&rsquo;t pay again.</p>
        )}
        {mine.status === "awaiting_payment" && !started && !mine.paymentProcessing && (
          <button type="button" className="button button-red event-reg-button" disabled={pending} onClick={() => start(pay)}>
            Pay {price ?? ""} to confirm
          </button>
        )}
        {mine.status === "awaiting_payment" && testPayments && <p className="field-hint">Test mode: no real money is taken.</p>}
        {ticket && (
          <figure className="event-ticket">
            {/* The SVG is generated on our server from the ticket code alone. */}
            <div className="event-ticket-qr" role="img" aria-label="Your ticket QR code" dangerouslySetInnerHTML={{ __html: ticket.svg }} />
            <figcaption>
              <strong>{mine.checkedIn ? "You're checked in" : "Your ticket"}</strong>
              <span>Show this at the door, or read out the code:</span>
              <code>{formatTicketCode(ticket.code)}</code>
            </figcaption>
          </figure>
        )}
        <Capacity confirmed={confirmed} capacity={capacity} />
        {message}
        {started
          ? <p className="field-hint">The event has started. If you can&rsquo;t make it, let an organizer know.</p>
          : <button type="button" className="text-button" onClick={cancel} disabled={pending}>Cancel my registration</button>}
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="event-reg-card">
        <Capacity confirmed={confirmed} capacity={capacity} />
        <Link href={`/login?next=${encodeURIComponent(`/events/${slug}`)}`} className="button button-red event-reg-button">Sign in to register</Link>
        <p className="field-hint">Free with your Google account. New here? <Link href="/join" className="inline-link">Join the Circle</Link></p>
      </div>
    );
  }

  if (blockedReason) {
    return (
      <div className="event-reg-card">
        {mine && <MyStatus status={mine.status} position={null} />}
        <p className="event-reg-note">{blockedReason}</p>
      </div>
    );
  }

  return (
    <form className="event-reg-card mentor-form" onSubmit={submit}>
      {mine?.status === "cancelled" && <p className="field-hint">You cancelled earlier. You can register again.</p>}
      <Capacity confirmed={confirmed} capacity={capacity} />
      {questions.map((q) => {
        const id = `reg-q-${q.id}`;
        const value = answers[q.id];
        const setValue = (v: string | boolean) => setAnswers((a) => ({ ...a, [q.id]: v }));
        const invalid = errorId === q.id ? { "aria-invalid": true, "aria-describedby": "reg-error" } : {};
        if (q.kind === "checkbox") {
          return <label key={q.id} className="consent-check"><input id={id} type="checkbox" checked={value === true} onChange={(e) => setValue(e.target.checked)} required={q.required} {...invalid} />{q.label}{q.required ? " (required)" : ""}</label>;
        }
        return (
          <label key={q.id} className="form-field" htmlFor={id}>
            {q.label}{!q.required && <small>Optional</small>}
            {q.kind === "long" && <textarea id={id} rows={3} {...invalid} maxLength={1000} value={typeof value === "string" ? value : ""} onChange={(e) => setValue(e.target.value)} required={q.required} />}
            {q.kind === "short" && <input id={id} type="text" {...invalid} maxLength={200} value={typeof value === "string" ? value : ""} onChange={(e) => setValue(e.target.value)} required={q.required} />}
            {q.kind === "choice" && (
              <select id={id} {...invalid} value={typeof value === "string" ? value : ""} onChange={(e) => setValue(e.target.value)} required={q.required}>
                <option value="">Choose one</option>
                {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            )}
          </label>
        );
      })}
      <label className="consent-check"><input type="checkbox" checked={updates} onChange={(e) => setUpdates(e.target.checked)} />Email me updates from the organizers about this event (optional)</label>
      {price && mode === "approval" && <p className="field-hint">If you&rsquo;re approved, you&rsquo;ll have a day to pay {price} to confirm your place.</p>}
      {price && testPayments && <p className="field-hint">Test mode: payments go through Razorpay&rsquo;s test system and no real money is taken.</p>}
      <p className="field-hint">The organizers will see your name, email{questions.length ? " and answers" : ""}. Nothing is shown publicly. We&rsquo;ll email you about your place (confirmation, waitlist, changes) and a reminder before the event.</p>
      {message}
      <button type="submit" className="button button-red event-reg-button" disabled={pending}>
        {pending && <Loader2 size={16} className="spin" aria-hidden="true" />}{mode === "approval" ? "Request to join" : price ? `Register and pay ${price}` : "Register"}
      </button>
    </form>
  );
}
