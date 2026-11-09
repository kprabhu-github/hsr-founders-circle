import Link from "next/link";
import AccountBar from "@/components/AccountBar";
import { InvitationCard, RequestCard, SuggestionCard } from "@/components/circle-connect/ConnectionCards";
import MemberShell, { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getOwnProfile, getPreferences } from "@/lib/circle-connect/profiles";
import { expireOverdue, listMyIntros, listMySuggestions } from "@/lib/circle-connect/intros";
import { FOUNDER_OPEN, LIMITS } from "@/lib/circle-connect/states";

export const metadata = { title: "Circle Connect connections" };
export const dynamic = "force-dynamic";

export default async function ConnectionsPage() {
  const member = await requireMember("/member/customer-growth/connections");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  await expireOverdue();
  const [profile, prefs, intros, suggestions] = await Promise.all([getOwnProfile(member.id), getPreferences(member.id), listMyIntros(member.id), listMySuggestions(member.id)]);
  const mine = intros.filter((i) => i.role === "founder");
  const invitations = intros.filter((i) => i.role === "recipient");
  const ready = profile?.readiness === "introduction_ready";
  const openCount = mine.filter((i) => FOUNDER_OPEN.includes(i.status)).length;
  const canRequest = ready && openCount < LIMITS.founderOpenRequests;

  return (
    <>
      <AccountBar member={member} />
      <MemberShell current="/member/customer-growth/connections" title="Connections" intro="Introductions here are always opt-in: an operator reviews each request, the other person decides, and contact details are shared only when they accept.">
        <section className="cc-section" aria-labelledby="suggested-heading">
          <h2 id="suggested-heading">Suggested for you</h2>
          {!ready ? (
            <div className="cc-empty-inline">
              <p>Suggestions open once your profile is ready for introductions. {profile ? "Your overview shows what to work on first." : "Start with the assessment."}</p>
              <Link href={profile ? "/member/customer-growth" : "/member/customer-growth/intake"} className="button button-light">{profile ? "See my next steps" : "Start the assessment"}</Link>
            </div>
          ) : suggestions.length === 0 && mine.length > 0 ? (
            <div className="cc-empty-inline">
              <p>You&rsquo;ve used your current suggestions. If someone else suitable opts in, an operator will add them here.</p>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="cc-empty-inline">
              <p><strong>No relevant opt-in introductions are available right now.</strong> We only suggest people who&rsquo;ve agreed to help, and we won&rsquo;t invent contacts.</p>
              <p>Meanwhile: <Link href="/programs#founder-hot-seat" className="inline-link">a Founder Hot Seat</Link>, <Link href="/mentorship/get-a-mentor" className="inline-link">a mentor</Link>, or <Link href="/resources/tools/audience-finder" className="inline-link">sharpen your target customer</Link>.</p>
            </div>
          ) : (
            <>
              {!canRequest && <p className="cc-note">You have {openCount} open requests, the most at one time. One needs to finish before you send another.</p>}
              <div className="cc-list">{suggestions.map((s) => <SuggestionCard key={s.id} s={s} canRequest={canRequest} />)}</div>
            </>
          )}
        </section>

        <section className="cc-section" aria-labelledby="requests-heading">
          <h2 id="requests-heading">My requests</h2>
          {mine.length === 0 ? <p className="cc-note">You haven&rsquo;t asked for an introduction yet.</p> : <div className="cc-list">{mine.map((i) => <RequestCard key={i.id} intro={i} />)}</div>}
        </section>

        <section className="cc-section" id="invitations" aria-labelledby="invitations-heading">
          <h2 id="invitations-heading">Invitations for me</h2>
          {invitations.length === 0 ? (
            <p className="cc-note">{prefs.purposes.length ? "Nothing yet. Operators only send requests that fit what you offered." : <>You&rsquo;re not receiving requests. <Link href="/member/customer-growth/preferences" className="inline-link">Offer to help</Link> if you&rsquo;d like to.</>}</p>
          ) : <div className="cc-list">{invitations.map((i) => <InvitationCard key={i.id} intro={i} />)}</div>}
        </section>
      </MemberShell>
    </>
  );
}
