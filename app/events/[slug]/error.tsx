"use client";

import Link from "next/link";
import { CalendarX2 } from "lucide-react";

/** Shown when an event page can't be loaded, e.g. the database is briefly unreachable. */
export default function EventError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-shell">
      <div className="container event-locked">
        <CalendarX2 size={26} aria-hidden="true" />
        <h1>We couldn&rsquo;t load this event</h1>
        <p>Something went wrong on our side. Please try again in a minute.</p>
        <div className="event-locked-actions">
          <button type="button" className="button button-red" onClick={reset}>Try again</button>
          <Link href="/events" className="button button-light">All events</Link>
        </div>
      </div>
    </div>
  );
}
