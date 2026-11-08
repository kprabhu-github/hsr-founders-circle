import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock3, HeartHandshake, PartyPopper, ShieldCheck } from "lucide-react";
import type { CurrentMember, MemberStatus } from "@/lib/auth/session";

const STATUS_COPY: Partial<Record<MemberStatus, { title: string; body: string }>> = {
  application: {
    title: "Your application is with the organizers.",
    body: "A real person from the Circle reviews every new member. You don't need to do anything else right now — we'll be in touch.",
  },
  waitlisted: {
    title: "You're on the waitlist.",
    body: "We keep gatherings small so conversations stay useful. We'll reach out as soon as there's room.",
  },
  active: {
    title: "You're a member of the Circle.",
    body: "Welcome in. New member features — the directory, introductions and event sign-ups — will appear here as they launch.",
  },
};

interface MemberWelcomeProps {
  member: CurrentMember;
}

/** Real, honest member home for the live site (the demo dashboard is preview-only). */
export default function MemberWelcome({ member }: MemberWelcomeProps) {
  const firstName = member.fullName.split(" ")[0] || "there";
  const status = STATUS_COPY[member.status] ?? STATUS_COPY.application!;
  const StatusIcon = member.status === "active" ? PartyPopper : Clock3;

  return (
    <div className="page-shell member-home">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">YOUR CIRCLE</span>
          <h1>Hi {firstName}, <span>good to see you.</span></h1>
        </div>
        <div className="member-status-card">
          <span className="trust-icon"><StatusIcon size={22} aria-hidden="true" /></span>
          <div>
            <h2>{status.title}</h2>
            <p>{status.body}</p>
          </div>
        </div>
        <div className="values-grid">
          <article>
            <ShieldCheck size={27} aria-hidden="true" />
            <h3>Founder verification</h3>
            <p>Verification is free and reviewed by organizers. It never depends on a paid plan.</p>
          </article>
          <article>
            <CalendarDays size={27} aria-hidden="true" />
            <h3>Gatherings</h3>
            <p>Dates and venues are shared with members first. <Link href="/events" className="inline-link">See the formats <ArrowUpRight size={14} aria-hidden="true" /></Link></p>
          </article>
          <article>
            <HeartHandshake size={27} aria-hidden="true" />
            <h3>Your privacy</h3>
            <p>Your contact details stay private. <Link href="/privacy" className="inline-link">How we handle your data <ArrowUpRight size={14} aria-hidden="true" /></Link></p>
          </article>
        </div>
      </div>
    </div>
  );
}
