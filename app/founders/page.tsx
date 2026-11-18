import { BadgeCheck, Briefcase, EyeOff, Handshake, HeartHandshake, LifeBuoy, TrendingUp, UsersRound } from "lucide-react";
import FoundersPreview from "@/components/FoundersPreview";
import EmptyState from "@/components/EmptyState";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { isPreviewMode } from "@/lib/preview";
import SurrealArt from "@/components/SurrealArt";

export const metadata = { title: "Find Founders" };

const DIRECTORY_RULES = [
  { Icon: BadgeCheck, title: "Verified members only", text: "Only signed-in, verified founders can browse the directory." },
  { Icon: EyeOff, title: "You choose what's visible", text: "Your profile shows what you choose. Phone numbers and emails are never listed." },
  { Icon: Handshake, title: "Introductions need a yes", text: "Contact details are shared only after both founders accept an introduction." },
];

const SEARCH_BY = [
  { Icon: Briefcase, title: "Industry", body: "SaaS, commerce, fintech, health, manufacturing, services — find people in your space or the one you're entering." },
  { Icon: TrendingUp, title: "Stage", body: "From idea and first product to growth — talk to someone one step ahead of you." },
  { Icon: LifeBuoy, title: "What they need", body: "See who is looking for hiring advice, a co-founder, customers or a sounding board." },
  { Icon: HeartHandshake, title: "What they can help with", body: "Find founders who've offered help on things you're stuck on right now." },
];

const INTRO_STEPS = [
  { title: "Ask with context", body: "Say who you'd like to meet and why — a short, honest note, not a sales pitch." },
  { title: "They decide", body: "The other founder sees your request and chooses to accept or decline. No reason needed." },
  { title: "Details are shared", body: "Only when both sides say yes are contact details exchanged." },
  { title: "Meet and follow up", body: "Have the conversation. If it helped, pass it on by helping someone else." },
];

function FoundersDetails() {
  return (
    <>
      <StepsSection
        id="intro-heading"
        eyebrow="HOW INTRODUCTIONS WORK"
        title="Introductions both sides want."
        description="No cold messages, no mass outreach. Every introduction starts with a reason and ends with a yes."
        steps={INTRO_STEPS}
      />
      <FeatureSection
        id="search-heading"
        eyebrow="FIND THE RIGHT PEOPLE"
        title={<>Search by what <span className="text-red">actually matters.</span></>}
        description="When the directory opens, verified members will be able to find each other by:"
        items={SEARCH_BY}
        columns={4}
        tone="paper"
      />
      <FaqSection
        id="founders-faq-heading"
        title={<>Your profile, <span className="text-red">your call.</span></>}
        items={[
          { q: "Who can see my profile?", a: "Only signed-in, verified members. The directory is never public and isn't shared with sponsors or partners." },
          { q: "Will my phone number or email be shown?", a: "No. Contact details are never listed. They're shared only after you accept an introduction." },
          { q: "What if I don't want to meet someone?", a: "Simply decline. You don't need to give a reason, and they won't see your contact details." },
          { q: "Do I have to be verified to be in the directory?", a: "Yes. Verification is free and reviewed by Circle organizers — it's how members know they're talking to real founders." },
        ]}
      />
      <CtaBand title={<>Be one of the first <span>founders listed.</span></>} body="Join now and get verified, so other founders can find you when the directory opens." href="/join" label="Join the Circle" />
    </>
  );
}

export default function FoundersPage() {
  if (isPreviewMode) {
    return (
      <>
        <FoundersPreview />
        <FoundersDetails />
      </>
    );
  }
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">CIRCLE CONNECT</span>
          <h1>Meet people who <span>get the journey.</span></h1>
          <p>Find founders by expertise, stage and what they need — with privacy built in from the start.</p>
          <SurrealArt name="connect" className="heading-art" />
        </div>
        <div className="values-grid">
          {DIRECTORY_RULES.map(({ Icon, title, text }) => (
            <article key={title}><Icon size={27} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
        <EmptyState
          Icon={UsersRound}
          art="circle"
          eyebrow="MEMBER DIRECTORY"
          title="The member directory is opening soon."
          body="Join now and get verified, so you're among the first founders others can find."
          points={["Get verified when you join, so people know who they're talking to", "Be listed among the first founders in the Circle", "Meet people building in Bengaluru who get what you're going through"]}
          actionHref="/join"
          actionLabel="Join the Circle"
        />
      </div>
      <FoundersDetails />
    </div>
  );
}
