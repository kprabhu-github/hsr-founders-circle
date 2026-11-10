"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { decideGuestAction, type EventActionResult } from "@/app/admin/events/actions";
import type { RegistrationStatus } from "@/lib/events/registration";

/** Approve or decline a request; remove a confirmed or waitlisted guest. Re-checked on the server. */
export default function GuestActions({ eventId, registrationId, name, status }: { eventId: string; registrationId: string; name: string; status: RegistrationStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<EventActionResult | null>(null);

  const act = (decision: "approve" | "decline", confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      try {
        const r = await decideGuestAction(eventId, registrationId, decision);
        setResult(r);
        if (r.ok) router.refresh();
      } catch {
        setResult({ ok: false, message: "Something went wrong. Nothing was changed." });
      }
    });
  };

  return (
    <div className="guest-actions">
      {status === "pending" && (
        <>
          <button type="button" className="button button-red guest-action" disabled={pending} onClick={() => act("approve")}>Approve<span className="sr-only"> {name}</span></button>
          <button type="button" className="button button-light guest-action" disabled={pending} onClick={() => act("decline", `Decline ${name}'s request?`)}>Decline<span className="sr-only"> {name}</span></button>
        </>
      )}
      {(status === "confirmed" || status === "waitlisted") && (
        <button type="button" className="text-button" disabled={pending} onClick={() => act("decline", `Remove ${name} from this event? Their place goes to the next person waiting.`)}>Remove<span className="sr-only"> {name}</span></button>
      )}
      {result && !result.ok && <span className="form-error" role="alert">{result.message}</span>}
      {result?.ok && <span className="visually-hidden" role="status">{name}: {result.message}</span>}
    </div>
  );
}
