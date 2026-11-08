import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CurrentMember, MemberStatus } from "@/lib/auth/session";

const NEXT_STEP: Record<MemberStatus, string> = {
  application: "An organizer is reviewing your application. Here's what you can explore in the meantime.",
  active: "Welcome in. Here's what's open to you in the Circle right now.",
  waitlisted: "You're on the waitlist — we'll reach out as soon as there's room.",
  suspended: "Your membership is paused.",
  deleted: "Your membership is closed.",
};

/**
 * Top of the member portal: a warm greeting band. (The member card lives in "My profile".)
 */
export default function MemberHero({ member }: { member: CurrentMember }) {
  const firstName = member.fullName.trim().split(/\s+/)[0] || "there";
  return (
    <section className="member-hero" aria-labelledby="member-hero-heading">
      <div className="container member-hero-inner">
        <div className="member-hero-copy">
          <span className="eyebrow">YOUR CIRCLE</span>
          <h1 id="member-hero-heading">Hi {firstName}, <span>good to see you.</span></h1>
          <p>{NEXT_STEP[member.status]}</p>
          <div className="member-hero-links">
            <Link href="/mentorship/get-a-mentor" className="inline-link">Ask for a mentor <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link href="/events" className="inline-link">See gatherings <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
