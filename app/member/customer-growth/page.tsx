import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Circle, ClipboardList, Compass, Handshake, Inbox, LineChart, Target, Users } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import MemberShell, { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { assessReadiness, buildBrief, READINESS_LABEL } from "@/lib/circle-connect/assessment";
import { getOwnProfile, getPreferences } from "@/lib/circle-connect/profiles";
import { expireOverdue, listMyIntros, listMySuggestions } from "@/lib/circle-connect/intros";
import { FOUNDER_OPEN, RECIPIENT_PENDING } from "@/lib/circle-connect/states";

export const metadata = { title: "Circle Connect" };
export const dynamic = "force-dynamic";

export default async function CustomerGrowthPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const member = await requireMember("/member/customer-growth");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;

  await expireOverdue();
  const [profile, prefs, intros, suggestions, { submitted }] = await Promise.all([
    getOwnProfile(member.id), getPreferences(member.id), listMyIntros(member.id), listMySuggestions(member.id), searchParams,
  ]);
  const hasSubmitted = profile !== null && profile.version > 0;
  const brief = profile ? buildBrief(profile.answers) : null;
  const readiness = profile && hasSubmitted ? assessReadiness(profile.answers) : null;
  const status = hasSubmitted ? profile.readiness : null; // operators may have adjusted it; that's what counts
  const mine = intros.filter((i) => i.role === "founder");
  const forMe = intros.filter((i) => i.role === "recipient" && RECIPIENT_PENDING.includes(i.status));
  const introduced = intros.filter((i) => i.otherParty?.email);
  const completed = intros.filter((i) => i.status === "conversation_completed" || i.myOutcome?.spoke === "yes");

  return (
    <>
      <AccountBar member={member} />
      <MemberShell current="/member/customer-growth" title="Find your next customer conversation" intro="Tell us who you want to reach. We'll suggest practical next steps and, where someone has agreed to help, a consent-first introduction.">
        {submitted === "1" && <p className="cc-banner" role="status"><CheckCircle2 size={18} aria-hidden="true" />Thanks. Your assessment is in, and an operator will review it. We aim to reply within 5 working days, but can&rsquo;t promise a match.</p>}

        <div className="cc-dashboard">
          <article className="cc-card cc-card-goal">
            <span className="cc-card-icon"><Target size={20} aria-hidden="true" /></span>
            <h2>My growth goal</h2>
            {!profile ? (
              <>
                <p>Start with a short assessment: what you sell, who buys it and what&rsquo;s in the way. It takes about 3–5 minutes.</p>
                <Link href="/member/customer-growth/intake" className="button button-red">Start the assessment<ArrowRight size={16} aria-hidden="true" /></Link>
              </>
            ) : !hasSubmitted ? (
              <>
                <p>You&rsquo;ve started your assessment. Your answers are saved as you go.</p>
                <Link href="/member/customer-growth/intake" className="button button-red">Resume the assessment<ArrowRight size={16} aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <p className="cc-goal">{brief?.goal ? `Next 30 days: ${brief.goal}` : "Set a 30-day goal"}</p>
                <dl className="cc-brief">
                  <div><dt>You offer</dt><dd>{brief?.offering}</dd></div>
                  <div><dt>Ideal customer</dt><dd>{brief?.customer}</dd></div>
                  <div><dt>Where you are</dt><dd>{brief?.stage} · {brief?.obstacle}</dd></div>
                </dl>
                {profile.status === "needs_update" && <p className="cc-note">You have unsubmitted edits. Operators still see your last submitted version.</p>}
                <Link href="/member/customer-growth/intake" className="inline-link">Revise my answers<ArrowUpRight size={14} aria-hidden="true" /></Link>
              </>
            )}
          </article>

          <article className="cc-card">
            <span className="cc-card-icon"><ClipboardList size={20} aria-hidden="true" /></span>
            <h2>Customer profile readiness</h2>
            {status && readiness ? (
              <>
                <p className={`cc-readiness is-${status}`}>{READINESS_LABEL[status]}</p>
                <ul className="cc-checks">
                  {readiness.checks.map((c) => (
                    <li key={c.key} className={c.met ? "is-met" : undefined}>
                      {c.met ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                      <span>{c.label}{!c.met && <small>{c.fix}</small>}</span>
                    </li>
                  ))}
                </ul>
                <p className="cc-note">A checklist to help you get the most from introductions, not a judgement of your business.</p>
              </>
            ) : <p>Your readiness checklist appears once you submit the assessment.</p>}
          </article>

          <article className="cc-card">
            <span className="cc-card-icon"><Compass size={20} aria-hidden="true" /></span>
            <h2>Recommended next steps</h2>
            {readiness ? <p>{readiness.nextStep}</p> : <p>Submit the assessment to get a recommendation.</p>}
            <ul className="cc-links">
              {status === "introduction_ready" && <li><Link href="/member/customer-growth/connections">See suggested introductions ({suggestions.length})<ArrowRight size={14} aria-hidden="true" /></Link></li>}
              <li><Link href="/programs#founder-hot-seat">Bring it to a Founder Hot Seat<ArrowRight size={14} aria-hidden="true" /></Link></li>
              <li><Link href="/mentorship/get-a-mentor">Ask for a go-to-market mentor<ArrowRight size={14} aria-hidden="true" /></Link></li>
              <li><Link href="/resources/tools/audience-finder">Sharpen your target customer<ArrowRight size={14} aria-hidden="true" /></Link></li>
            </ul>
          </article>

          <article className="cc-card">
            <span className="cc-card-icon"><Handshake size={20} aria-hidden="true" /></span>
            <h2>My introduction requests</h2>
            {mine.length === 0 ? <p>{status === "introduction_ready" ? (suggestions.length ? "You have suggestions waiting. Pick one to request an introduction." : "No relevant opt-in introductions are available right now. We'll suggest one if someone suitable opts in.") : "Requests open once your profile is ready for introductions."}</p> : (
              <p><strong>{mine.filter((i) => FOUNDER_OPEN.includes(i.status)).length}</strong> open · <strong>{introduced.filter((i) => i.role === "founder").length}</strong> introduced</p>
            )}
            <Link href="/member/customer-growth/connections" className="inline-link">Open connections<ArrowUpRight size={14} aria-hidden="true" /></Link>
          </article>

          <article className="cc-card">
            <span className="cc-card-icon"><Inbox size={20} aria-hidden="true" /></span>
            <h2>Invitations for me</h2>
            {prefs.purposes.length === 0 ? (
              <p>You haven&rsquo;t offered to help others yet, so nobody can send you requests. <Link href="/member/customer-growth/preferences" className="inline-link">Choose how you can help</Link></p>
            ) : (
              <p>{forMe.length ? <><strong>{forMe.length}</strong> waiting for your reply.</> : "Nothing waiting for you."} {prefs.paused && "Requests are paused."}</p>
            )}
            {forMe.length > 0 && <Link href="/member/customer-growth/connections#invitations" className="button button-red">Reply now<ArrowRight size={16} aria-hidden="true" /></Link>}
          </article>

          <article className="cc-card">
            <span className="cc-card-icon"><Users size={20} aria-hidden="true" /></span>
            <h2>Programs and mentors</h2>
            <p><strong>First 10 Customers Circle</strong> is a planned four-week pilot for about 20–30 Bengaluru founders. Ten customers aren&rsquo;t promised; better conversations are the aim.</p>
            <Link href="/programs/circle-connect#first-10" className="inline-link">How the pilot works<ArrowUpRight size={14} aria-hidden="true" /></Link>
          </article>

          <article className="cc-card cc-card-wide">
            <span className="cc-card-icon"><LineChart size={20} aria-hidden="true" /></span>
            <h2>My progress</h2>
            <dl className="stat-grid">
              <div className="stat-tile"><dt>Introductions made</dt><dd><strong>{introduced.length}</strong></dd></div>
              <div className="stat-tile"><dt>Conversations held</dt><dd><strong>{completed.length}</strong></dd></div>
              <div className="stat-tile"><dt>Feedback given</dt><dd><strong>{intros.filter((i) => i.myOutcome).length}</strong></dd></div>
            </dl>
            <p className="cc-note">Counted from what you and the other person record. Sales you mention are self-reported and never shown publicly.</p>
          </article>
        </div>
      </MemberShell>
    </>
  );
}
