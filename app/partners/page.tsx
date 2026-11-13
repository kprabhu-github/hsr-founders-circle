import Link from "next/link";
import { ArrowUpRight, Building2, CircleCheck, Eye, Handshake, Lightbulb, Mail, Megaphone, ShieldCheck, ShieldOff, Target, UsersRound } from "lucide-react";
import PartnersPreview from "@/components/PartnersPreview";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { contact } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";
import SurrealArt from "@/components/SurrealArt";

export const metadata = { title: "Partner with the Circle" };

const OPTIONS = [
  { Icon: Megaphone, title: "Event sponsorship", desc: "Support valuable founder gatherings with agreed branding and deliverables." },
  { Icon: Handshake, title: "Ecosystem partnership", desc: "Offer approved, relevant benefits and practical services to community members." },
  { Icon: Building2, title: "Venue & knowledge partner", desc: "Host curated conversations, workshops and expert sessions." },
];

const PRINCIPLES = [
  { Icon: Target, title: "Useful to founders first", body: "Every partnership has to genuinely help members. If it doesn't, we'll say no — however good the deal." },
  { Icon: Eye, title: "Clearly labelled", body: "Sponsored sessions and partner offers are always marked, so members know what's an ad and what isn't." },
  { Icon: ShieldOff, title: "No member data", body: "Partners never receive member lists or contact details. Members choose whether to reach out." },
  { Icon: CircleCheck, title: "Reviewed by organizers", body: "Organizers agree what's offered, how it's presented and what members can expect." },
];

const PROCESS = [
  { title: "Start a conversation", body: "Tell us who you are, what you'd offer founders and the kind of partnership you have in mind." },
  { title: "Shape it together", body: "Organizers work with you on something members will genuinely value — a session, a venue, a benefit." },
  { title: "Agree the details", body: "What's offered, how it's labelled, and what success looks like, agreed in writing upfront." },
  { title: "Deliver and review", body: "Run it, hear what members thought, and decide together whether to do it again." },
];

const WHAT_YOU_CAN_OFFER = [
  { Icon: Building2, title: "A space", body: "Host a breakfast, hot seat or after-hours evening at your office, café or venue." },
  { Icon: Lightbulb, title: "Expertise", body: "Lead a practical session on legal, finance, hiring, sales or tech that founders struggle with." },
  { Icon: Handshake, title: "A founder benefit", body: "Offer members a genuinely useful discount, credit or service." },
  { Icon: UsersRound, title: "Support for gatherings", body: "Help make events happen with food, logistics or production." },
];

function PartnersDetails() {
  return (
    <>
      <FeatureSection
        id="offer-heading"
        eyebrow="WAYS TO CONTRIBUTE"
        title={<>What you could <span className="text-red">bring to the Circle.</span></>}
        items={WHAT_YOU_CAN_OFFER}
        columns={4}
        tone="paper"
      />
      <FeatureSection
        id="principles-heading"
        eyebrow="OUR PARTNERSHIP PRINCIPLES"
        title={<>Good for founders, <span className="text-red">or not at all.</span></>}
        description="These protect members — and they're also why partnering with the Circle means something."
        items={PRINCIPLES}
        columns={4}
      />
      <StepsSection
        id="partner-process-heading"
        eyebrow="HOW IT WORKS"
        title="From first conversation to first event."
        steps={PROCESS}
      />
      <FaqSection
        id="partners-faq-heading"
        title={<>Partnership <span className="text-red">questions.</span></>}
        items={[
          { q: "Will we get access to member contact details?", a: "No. Partners never receive member lists or contact details. Members decide whether to get in touch with you." },
          { q: "Can we pitch our product at a gathering?", a: "Gatherings are for founder conversations, not sales pitches. A practical, clearly labelled session that genuinely helps founders is welcome." },
          { q: "What kind of companies do you partner with?", a: "Ones whose products, services or expertise help founders build better companies — and who are happy to follow the principles above." },
        ]}
      />
    </>
  );
}

export default function PartnersPage() {
  if (isPreviewMode) {
    return (
      <>
        <PartnersPreview />
        <PartnersDetails />
        <CtaBand title={<>Let&rsquo;s build something <span>founders value.</span></>} body="Start with a conversation about what you'd like to offer." href="/partners" label="Partner with us" />
      </>
    );
  }
  const mailto = contact.email
    ? `mailto:${contact.email}?subject=${encodeURIComponent("Partnership with Founder Circle")}`
    : null;
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">PARTNERSHIPS & SPONSORSHIP</span>
          <h1>Partner with <span>purpose.</span></h1>
          <p>Support experiences, learning and shared opportunities that deliver genuine value to the founder community.</p>
          <SurrealArt name="partners" className="heading-art" />
        </div>
        <div className="values-grid">
          {OPTIONS.map(({ Icon, title, desc }) => (
            <article key={title}><Icon size={27} aria-hidden="true" /><h3>{title}</h3><p>{desc}</p></article>
          ))}
        </div>
        <div className="partner-form-row">
          <div>
            <span className="eyebrow">WORK WITH THE CIRCLE</span>
            <h2>Let&rsquo;s create something useful for founders.</h2>
            <p>Sponsor access is scoped to agreed activities. Member contact details are never shared with sponsors or advertisers.</p>
            <div className="notice-box"><ShieldCheck size={19} aria-hidden="true" /> We say no to partnerships that would spam members or sell their data.</div>
          </div>
          <div className="form-paper partner-contact">
            <h3>Start a conversation</h3>
            <p className="form-subtitle">Tell us who you are, what you&rsquo;d like to offer founders, and the kind of partnership you have in mind.</p>
            {mailto ? (
              <a href={mailto} className="button button-red"><Mail size={16} aria-hidden="true" /> Email {contact.email}</a>
            ) : (
              <>
                <p className="form-subtitle">The best way in today is through a Circle organizer — join the community and mention you&rsquo;re interested in partnering.</p>
                <Link href="/join" className="button button-red">Join the Circle <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </>
            )}
          </div>
        </div>
      </div>
      <PartnersDetails />
      <CtaBand
        title={<>Let&rsquo;s build something <span>founders value.</span></>}
        body="Start with a conversation about what you'd like to offer."
        href={mailto ?? "/join"}
        label={mailto ? "Email the organizers" : "Join and get in touch"}
      />
    </div>
  );
}
