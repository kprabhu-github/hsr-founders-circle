import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, Minus } from "lucide-react";
import Reveal from "@/components/Reveal";
import { CtaBand, FaqSection, StepsSection } from "@/components/PageSections";
import { liveMemberFeatures, memberFeatures, premiumFeatures, faq } from "@/lib/content";
import { isPreviewMode } from "@/lib/preview";
import Illustration from "@/components/Illustration";

export const metadata = { title: "Community & Premium Membership" };

// Unapproved pricing questions are preview-only.
const PREVIEW_ONLY_FAQ = new Set(["Are membership and program prices final?"]);

// Member vs verified founder. Keep every cell true to how the platform works today.
const COMPARISON: { label: string; member: string | boolean; verified: string | boolean }[] = [
  { label: "Who it's for", member: "Anyone building or about to build", verified: "Founders and co-founders running a company" },
  { label: "How you get it", member: "Sign up with Google", verified: "Free review by a Circle organizer" },
  { label: "Cost", member: "Free", verified: "Free — never tied to a paid plan" },
  { label: "Member account and updates", member: true, verified: true },
  { label: "Circle gatherings", member: true, verified: true },
  { label: "Verified founder badge", member: false, verified: true },
  { label: "Listed in the founder directory (coming soon)", member: false, verified: true },
];

const JOIN_STEPS = [
  { title: "Sign up with Google", body: "Takes a few seconds. We receive only your name, email and photo." },
  { title: "Share your company details", body: "For founder verification, an organizer will ask about your role and company." },
  { title: "Organizer review", body: "A real person reviews every new member — no bots, no automatic approvals." },
  { title: "Get verified (founders)", body: "Founders receive the verified badge after review. Free, always." },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <span className="compare-yes"><Check size={17} aria-label="Included" /></span>;
  if (value === false) return <span className="compare-no"><Minus size={17} aria-label="Not included" /></span>;
  return <>{value}</>;
}

export default function MembershipPage() {
  const features = isPreviewMode ? memberFeatures : liveMemberFeatures;
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">MEMBERSHIP OPTIONS</span>
          <h1>Every founder deserves <span>a useful Circle.</span></h1>
          <p>{isPreviewMode ? "Open community membership, verified founder credentials and optional Premium benefits are separate parts of the experience." : "Joining is free, and founder verification is a separate, free review — never something you can buy."}</p>
          <Illustration name="badge" className="heading-art" />
        </div>
        <div className={`membership-plan-grid membership-page-grid${isPreviewMode ? "" : " single"}`}>
          <div className="membership-card">
            <span className="eyebrow">FREE CORE COMMUNITY</span>
            <h3>Circle Free</h3>
            <div className="price">₹0</div>
            <p>Explore connections, community events, learning and opportunities.</p>
            <ul>{features.map((f) => <li key={f}><Check size={16} aria-hidden="true" />{f}</li>)}</ul>
            <Link href="/join" className="button button-light">Join Free <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {isPreviewMode && (
            <div className="membership-card dark-card">
              <span className="pill-dark">PROPOSED PRICING · NOT FINAL</span>
              <h3>Founder Premium</h3>
              <div className="price">₹2,999 <small>/ year · pricing test</small></div>
              <p>Enhanced access for founders who want more curated support.</p>
              <ul>{premiumFeatures.map((f) => <li key={f}><Check size={16} aria-hidden="true" />{f}</li>)}</ul>
              <Link href="/join" className="button button-red">Explore Premium <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          )}
        </div>
        <div className="verification-callout">
          <BadgeCheck size={30} aria-hidden="true" />
          <div>
            <h3>Verification is earned, not purchased.</h3>
            <p>{isPreviewMode ? "Community membership is open. Verified founder status requires a separate eligibility review. Premium is an optional subscription and does not grant verification." : "Community membership is open to everyone. Verified founder status needs a separate review by Circle organizers, and no paid plan can grant it."}</p>
          </div>
        </div>
      </div>

      <section className="section-pad page-section tone-paper" aria-labelledby="compare-heading">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <span className="eyebrow">MEMBER OR VERIFIED FOUNDER?</span>
              <h2 id="compare-heading">Two ways to <span className="text-red">be part of it.</span></h2>
              <p>Everyone starts as a member. Founders can then be verified — for free.</p>
            </div>
          </Reveal>
          <div className="compare-wrap">
            <table className="compare-table">
              <thead>
                <tr><th scope="col"><span className="visually-hidden">Feature</span></th><th scope="col">Member</th><th scope="col">Verified founder</th></tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td><Cell value={row.member} /></td>
                    <td><Cell value={row.verified} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <StepsSection
        id="join-steps-heading"
        eyebrow="HOW TO JOIN"
        title="Four steps, no forms to fight."
        description="From sign-up to verified founder, with a real person reviewing along the way."
        steps={JOIN_STEPS}
      />

      <FaqSection
        id="membership-faq-heading"
        title={<>Membership <span className="text-red">questions.</span></>}
        items={[
          ...faq.filter((f) => isPreviewMode || !PREVIEW_ONLY_FAQ.has(f.q)).map((f) => ({ q: f.q, a: f.a })),
          { q: "Can I leave or delete my account?", a: <>Yes, any time. Ask an organizer and your account and data will be removed. <Link href="/privacy">How we handle your data</Link>.</> },
        ]}
      />

      <CtaBand title={<>Start as a member. <span>Get verified free.</span></>} body="It takes a few seconds with Google, and a real person reviews every new member." href="/join" label="Join for free" />
    </div>
  );
}
