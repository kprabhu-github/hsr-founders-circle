import Link from "next/link";
import { ArrowUpRight, Building2, CalendarDays, Clock3, Handshake, HeartHandshake, PartyPopper, ShieldCheck } from "lucide-react";
import type { CurrentMember, MemberStatus } from "@/lib/auth/session";
import MemberHero from "@/components/MemberHero";
import MemberProfileCard from "@/components/MemberProfileCard";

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
  /** Shows the link to event management for Super Admins, Chapter Admins and Organizers. */
  canManageEvents?: boolean;
}

/** Real, honest member home for the live site (the demo dashboard is preview-only). */
export default function MemberWelcome({ member, canManageEvents = false }: MemberWelcomeProps) {
  const status = STATUS_COPY[member.status] ?? STATUS_COPY.application!;
  const StatusIcon = member.status === "active" ? PartyPopper : Clock3;

  return (
    <div className="member-home">
      <MemberHero member={member} />
      <div className="container member-home-body">
        <div className="member-status-card">
          <span className="trust-icon"><StatusIcon size={22} aria-hidden="true" /></span>
          <div>
            <h2>{status.title}</h2>
            <p>{status.body}</p>
          </div>
        </div>
        <section className="member-profile-section" aria-labelledby="my-profile-heading">
          <h2 id="my-profile-heading">My profile</h2>
          <MemberProfileCard fullName={member.fullName} memberSince={member.memberSince.toISOString()} chapterName={member.chapterName} status={member.status} />
        </section>
        <Link href="/member/customer-growth" className="featured-guide cc-portal-link">
          <span className="featured-guide-icon"><Handshake size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>Circle Connect · pilot</strong>
            <span>Find your next customer conversation: a short assessment, practical next steps and consent-first introductions.</span>
          </span>
          <span className="featured-guide-cta">Open <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link href="/member/startups" className="featured-guide featured-guide-light cc-portal-link">
          <span className="featured-guide-icon"><Building2 size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>Startup directory · Premium</strong>
            <span>Thousands of Bharat startups: what they do, their stage and founders, filtered by sector and city.</span>
          </span>
          <span className="featured-guide-cta">Open <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link href="/member/events" className="featured-guide featured-guide-light cc-portal-link">
          <span className="featured-guide-icon"><CalendarDays size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>My events</strong>
            <span>Events you&rsquo;ve registered for, your place on any waitlist, and cancelling if plans change.</span>
          </span>
          <span className="featured-guide-cta">Open <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        {canManageEvents && (
          <Link href="/admin/events" className="featured-guide featured-guide-light cc-portal-link">
            <span className="featured-guide-icon"><CalendarDays size={26} aria-hidden="true" /></span>
            <span className="featured-guide-copy">
              <strong>Manage events · organizers</strong>
              <span>Create, publish and cancel events for your chapter.</span>
            </span>
            <span className="featured-guide-cta">Open <ArrowUpRight size={16} aria-hidden="true" /></span>
          </Link>
        )}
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
