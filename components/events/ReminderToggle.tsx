"use client";

import { useState, useTransition } from "react";
import { setRemindersAction } from "@/app/events/actions";

/** Switch event reminder emails on or off. Emails about your own registrations always go out. */
export default function ReminderToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div className="reminder-toggle">
      <label className="consent-check">
        <input type="checkbox" checked={on} disabled={pending} onChange={(e) => {
          const next = e.target.checked;
          start(async () => {
            try {
              const r = await setRemindersAction(next);
              if (r.ok) setOn(next);
              setMessage(r.message);
            } catch {
              setMessage("Something went wrong. Please try again.");
            }
          });
        }} />
        Email me a reminder the day before and two hours before events I&rsquo;m confirmed for
      </label>
      {message && <p className="field-hint" role="status">{message}</p>}
    </div>
  );
}
