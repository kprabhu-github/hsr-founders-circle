import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Building2, HeartHandshake, LockKeyhole, Scale, ShieldCheck, UsersRound } from "lucide-react";
import { OrganizersSection } from "@/components/TrustSections";
import { CtaBand, FaqSection, FeatureSection, StepsSection, StorySection } from "@/components/PageSections";
import HouseRules from "@/components/HouseRules";
import { communityPhotos, organizers } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "About the Circle" };

const VALUES = [
  { Icon: UsersRound, title: "Belonging", text: "A welcoming network, with a separate verification process for founder credentials." },
  { Icon: HeartHandshake, title: "Reciprocity", text: "We celebrate practical help, thoughtful introductions and shared experience." },
  { Icon: ShieldCheck, title: "Trust", text: "Privacy, permission, consent and quality matter more than raw member counts." },
];

const JOURNEY = [
  { title: "A group of founders in HSR Layout", body: "It began as a WhatsApp community where Bengaluru founders asked questions, shared leads and helped each other out." },
  { title: "Small, purposeful gatherings", body: "Conversations moved offline into breakfasts, hot seats and relaxed meetups — kept small so everyone gets heard." },
  { title: "A verified member platform", body: "This site: one home for members, free founder verification and, step by step, introductions and events." },
  { title: "Chapters across India", body: "Growing city by city toward 10,000 verified, engaged founders — without losing the personal trust that started it." },
];

const HOW_WE_RUN = [
  { Icon: Scale, title: "One set of standards", body: "The Circle is centrally governed, so membership, verification and privacy work the same way everywhere." },
  { Icon: Building2, title: "Local chapters", body: "Each city chapter has its own organizers, who can run things locally within those shared standards." },
  { Icon: BadgeCheck, title: "Verification ≠ payment", body: "Founder verification is reviewed by people and is always free. No plan can buy it." },
  { Icon: LockKeyhole, title: "Private by default", body: "Member contact details are never public and are shared only when both founders agree." },
];

export default function AboutPage() {
  const storyPhoto = communityPhotos[0];
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">OUR STORY</span>
          <h1>Built for founders.<br /><span>Built around trust.</span></h1>
          <p>Founders Circle is a Bengaluru-rooted community growing toward an India-wide network of 10,000 verified, engaged founders.</p>
        </div>
        <div className="about-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {storyPhoto ? <img src={storyPhoto.src} alt={storyPhoto.alt} /> : <img src="/assets/founder-roundtable.webp" alt="Illustrative roundtable with Indian founders" />}
          <div>
            <span className="eyebrow">THE THINKING BEHIND THE CIRCLE</span>
            <h2>Conversations that help builders move forward.</h2>
            <p>We&rsquo;re turning a WhatsApp-first founder community into a structured digital home for meaningful relationships, peer learning, events, mentorship and shared opportunities.</p>
            <p>We believe communities are valuable when founders can give help and receive it.</p>
          </div>
        </div>
        <div className="values-grid">
          {VALUES.map(({ Icon, title, text }) => (
            <article key={title}><Icon size={27} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </div>

      <StorySection id="why-heading" eyebrow="WHY WE EXIST" title={<>Building a company is lonely. <span className="text-red">It doesn&rsquo;t have to be.</span></>}>
        <p>Most founders hit the same walls — the first hires, the first customers, the first time money gets tight. The answers usually exist, just in someone else&rsquo;s head, a few streets away.</p>
        <p>The Circle exists to make that someone easy to find. Not through mass networking or endless group chats, but through small rooms, honest conversations and introductions that both sides actually want.</p>
      </StorySection>

      <StepsSection
        id="journey-heading"
        eyebrow="WHERE WE'RE HEADING"
        title="From a group chat to a founder network."
        description="The same idea at every stage: founders helping founders, with trust that's earned rather than assumed."
        steps={JOURNEY}
      />

      <FeatureSection
        id="run-heading"
        eyebrow="HOW THE CIRCLE IS RUN"
        title={<>Clear rules, <span className="text-red">local people.</span></>}
        description="The principles that stay the same as the Circle grows."
        items={HOW_WE_RUN}
        columns={4}
        tone="paper"
      />

      <HouseRules compact />

      {organizers.length > 0 && <OrganizersSection />}

      <div className="container">
        <div className="organizers-placeholder about-involved">
          <div>
            <span className="eyebrow">{organizers.length > 0 ? "GET INVOLVED" : "MEET THE ORGANIZERS"}</span>
            <h2>{organizers.length > 0 ? "Help build the Circle with us." : "The people behind the Circle."}</h2>
            <p>
              {isPreviewMode && organizers.length === 0
                ? "Preview: leadership-approved names, roles, bios and photographs go in lib/community.ts. We have deliberately not invented founders or committee members."
                : "The Circle is run by founders and organizers from the community. If you'd like to host a gathering, mentor or help organize, we'd love to hear from you."}
            </p>
          </div>
          <Link href="/join" className="button button-red">Get involved <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>

      <FaqSection
        id="about-faq-heading"
        title={<>About <span className="text-red">the Circle.</span></>}
        items={[
          { q: "Is it only for founders in HSR Layout?", a: "No. The Circle started in HSR Layout, Bengaluru, and is open to founders across the city — with chapters in other cities planned over time." },
          { q: "Is this the same as HSR Founders Club?", a: "No. Founders Circle is a separate community with its own membership, verification and organizers." },
          { q: "How is the Circle different from a WhatsApp group?", a: "Groups are great for quick questions but noisy for everything else. The Circle adds verified profiles, small gatherings and consent-based introductions, so the right people find each other without the noise." },
          { q: "How can I help organize or host?", a: <>Join the Circle and tell an organizer what you&rsquo;d like to do — host a breakfast, run a hot seat, mentor or help with a chapter. <Link href="/join">Join here</Link>.</> },
        ]}
      />

      <CtaBand title={<>Find your people. <span>Join the Circle.</span></>} body="Free to join, reviewed by real people, built for founders who want to help each other." href="/join" label="Join the Circle" />
    </div>
  );
}
