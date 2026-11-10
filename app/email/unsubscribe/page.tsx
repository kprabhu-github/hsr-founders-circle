import Link from "next/link";
import { MailX } from "lucide-react";
import UnsubscribeButton from "@/components/events/UnsubscribeButton";
import { emailTokenSecret, readUnsubscribeToken } from "@/lib/email/tokens";

export const metadata = { title: "Email preferences", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const token = (await searchParams).t ?? "";
  const target = readUnsubscribeToken(token, emailTokenSecret());
  return (
    <div className="page-shell">
      <div className="container event-locked">
        <MailX size={26} aria-hidden="true" />
        {target ? (
          <>
            <h1>{target.kind === "reminders" ? "Stop event reminders?" : "Stop updates about this event?"}</h1>
            <p>
              {target.kind === "reminders"
                ? "You'll still get emails about your registrations (confirmations, waitlist news, changes and cancellations), just not the reminders before each event."
                : "You'll still get emails about your own place at this event. Only the organizers' updates will stop."}
            </p>
            <UnsubscribeButton token={token} />
          </>
        ) : (
          <>
            <h1>This link isn&rsquo;t valid</h1>
            <p>It may be incomplete or out of date. You can manage reminder emails from My events.</p>
          </>
        )}
        <Link href="/member/events" className="inline-link">Go to My events</Link>
      </div>
    </div>
  );
}
