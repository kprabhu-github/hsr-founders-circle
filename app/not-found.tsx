import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export const metadata: Metadata = { title: "Page not found" };

/** Branded 404 — replaces Next.js's default page, which injected its own colours. */
export default function NotFound() {
  return (
    <div className="page-shell">
      <div className="container not-found">
        <EmptyState
          Icon={Compass}
          art="lost"
          eyebrow="PAGE NOT FOUND"
          title="We couldn't find that page."
          body="The link may be old or mistyped. Here are some good places to pick up from."
          actionHref="/"
          actionLabel="Back to the homepage"
        />
        <nav className="not-found-links" aria-label="Popular pages">
          <Link href="/events">Events</Link>
          <Link href="/about">Our story</Link>
          <Link href="/membership">Membership</Link>
          <Link href="/join">Join the Circle</Link>
        </nav>
      </div>
    </div>
  );
}
