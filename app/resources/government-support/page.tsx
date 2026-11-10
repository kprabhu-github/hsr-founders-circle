import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CalendarCheck, Check, ExternalLink, FileText, Info, Landmark, MapPin, Search } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { CtaBand, FaqSection, StepsSection } from "@/components/PageSections";
import {
  DPIIT_ELIGIBILITY, DPIIT_LINKS, FUNDING_SCHEMES, GUIDE_LAST_CHECKED, KARNATAKA, NETWORKS,
  OFFICIAL_BENEFITS_PLAYBOOK, RECOGNITION_BENEFITS, type GuideLink,
} from "@/lib/government-support";
import Illustration from "@/components/Illustration";

export const metadata: Metadata = {
  title: "Government Support for Founders",
  description: "A plain-language guide to DPIIT startup recognition, government funding schemes, mentorship and Karnataka startup support — with links to the official sources.",
};

function OfficialLink({ href, label, isPdf }: { href: string; label: string; isPdf?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="guide-link">
      {isPdf ? <FileText size={15} aria-hidden="true" /> : <ExternalLink size={15} aria-hidden="true" />}
      {label}
      <span className="visually-hidden"> (official site{isPdf ? ", PDF" : ""}, opens in a new tab)</span>
    </a>
  );
}

function GuideGrid({ id, eyebrow, title, description, items, tone = "white" }: { id: string; eyebrow: string; title: React.ReactNode; description?: string; items: GuideLink[]; tone?: "white" | "paper" }) {
  return (
    <section className={`section-pad page-section tone-${tone}`} aria-labelledby={id}>
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow={eyebrow} description={description}>
            <span id={id}>{title}</span>
          </SectionHeading>
        </Reveal>
        <div className={`feature-grid ${items.length === 2 ? "cols-2" : "cols-4"}`}>
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 50}>
              <article className="feature-card guide-card">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <OfficialLink href={item.href} label={item.linkLabel} isPdf={item.isPdf} />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const HOW_THE_CIRCLE_HELPS = [
  { title: "Ask someone who's done it", body: "Chances are another member has applied for recognition or a scheme. The Circle helps you find them." },
  { title: "Bring it to a Hot Seat", body: "Stuck on an application? A Founder Hot Seat is a good place to work through it with peers." },
  { title: "Get verified faster", body: "Already DPIIT recognised? Mention it during founder verification — organizers can check it against the official register." },
  { title: "Share what you learn", body: "Got through a scheme? A short guide for the next founder is one of the most useful things you can contribute." },
];

export default function GovernmentSupportPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">FOUNDER GUIDE · GOVERNMENT SUPPORT</span>
          <h1>Government support, <span>in plain language.</span></h1>
          <p>What Startup India recognition is, what it can unlock, and which schemes, mentors and state programmes are worth knowing about — with a link to the official source for every detail.</p>
          <Illustration name="documents" className="heading-art" />
        </div>
        <div className="guide-notice" role="note">
          <Info size={18} aria-hidden="true" />
          <span>
            <strong>Independent guide.</strong> Founders Circle is a founder community and is not affiliated with Startup India, DPIIT or the Government of India. Rules and schemes change — always confirm on the official pages before you apply.{" "}
            <span className="guide-checked"><CalendarCheck size={14} aria-hidden="true" /> Links last checked {GUIDE_LAST_CHECKED}</span>
          </span>
        </div>
      </div>

      <section className="section-pad page-section tone-paper" aria-labelledby="dpiit-heading">
        <div className="container guide-dpiit">
          <Reveal>
            <div>
              <span className="eyebrow">START HERE</span>
              <h2 id="dpiit-heading" className="story-split-title">DPIIT startup recognition</h2>
              <p className="guide-lede">Recognition by DPIIT (the government&rsquo;s Department for Promotion of Industry and Internal Trade) is the gateway to most central startup benefits: tax benefits, easier compliance, faster IP processing and easier public procurement.</p>
              <div className="guide-actions">
                <a href={DPIIT_LINKS.eligibility} target="_blank" rel="noopener noreferrer" className="button button-red">
                  <Search size={16} aria-hidden="true" /> Check eligibility &amp; benefits<span className="visually-hidden"> (official site, opens in a new tab)</span>
                </a>
                <a href={DPIIT_LINKS.apply} target="_blank" rel="noopener noreferrer" className="button button-light">
                  How to apply <ExternalLink size={15} aria-hidden="true" /><span className="visually-hidden"> (official site, opens in a new tab)</span>
                </a>
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="guide-criteria">
              <h3><BadgeCheck size={18} aria-hidden="true" /> Who is eligible (standard recognition)</h3>
              <ul>
                {DPIIT_ELIGIBILITY.map((c) => (
                  <li key={c.label}><Check size={16} aria-hidden="true" /><span><strong>{c.label}.</strong> {c.text}</span></li>
                ))}
              </ul>
              <p className="guide-small">There is also a separate deep-tech recognition category with its own criteria. Summary based on the official recognition page; the official criteria always apply.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <GuideGrid
        id="benefits-heading"
        eyebrow="WHAT RECOGNITION CAN UNLOCK"
        title={<>Benefits worth <span className="text-red">knowing about.</span></>}
        description="The main benefits available to DPIIT-recognised startups. Each has its own conditions — follow the link for the details."
        items={RECOGNITION_BENEFITS}
      />
      <div className="container guide-more">
        <OfficialLink href={OFFICIAL_BENEFITS_PLAYBOOK} label="Full list: benefits for recognised startups (April 2026 playbook)" isPdf />
        <OfficialLink href={DPIIT_LINKS.updates} label="Latest recognition and tax updates" />
      </div>

      <GuideGrid
        id="funding-heading"
        eyebrow="FUNDING SCHEMES"
        title={<>Where government <span className="text-red">funding fits in.</span></>}
        description="Schemes that support startups directly or through funds, incubators and lenders."
        items={FUNDING_SCHEMES}
        tone="paper"
      />
      <div className="container funding-crosslink">
        <p className="funding-crosslink-text">Looking beyond government schemes? The <Link href="/resources/funding">funding directory</Link> lists VCs, angel networks, accelerators and incubators too, with deadlines.</p>
      </div>

      <GuideGrid
        id="networks-heading"
        eyebrow="MENTORS & NETWORKS"
        title={<>Official mentorship <span className="text-red">and networks.</span></>}
        items={NETWORKS}
      />

      <GuideGrid
        id="karnataka-heading"
        eyebrow="FOR BENGALURU FOUNDERS"
        title={<><MapPin size={28} aria-hidden="true" className="guide-pin" /> Karnataka <span className="text-red">startup support.</span></>}
        description="States run their own startup policies alongside the central schemes."
        items={KARNATAKA}
        tone="paper"
      />

      <div className="container">
        <div className="guide-verify">
          <Landmark size={26} aria-hidden="true" />
          <div>
            <h3>Already recognised? Verify a certificate</h3>
            <p>The official portal lets anyone check that a DPIIT recognition certificate is genuine — useful before partnering with, hiring from or investing in a startup.</p>
          </div>
          <OfficialLink href={DPIIT_LINKS.validate} label="Verify a certificate" />
        </div>
      </div>

      <StepsSection
        id="circle-helps-heading"
        eyebrow="HOW THE CIRCLE HELPS"
        title="Government forms, founder help."
        description="The official sites tell you what exists. Other founders tell you what actually worked."
        steps={HOW_THE_CIRCLE_HELPS}
      />

      <FaqSection
        id="gov-faq-heading"
        title={<>Common <span className="text-red">questions.</span></>}
        items={[
          { q: "Do I need DPIIT recognition to join the Circle?", a: "No. The Circle is open to founders whether or not they're recognised. Recognition can simply help as evidence during founder verification." },
          { q: "Is Founders Circle part of Startup India?", a: "No. We're an independent founder community. This page is a plain-language summary that links to the official sources." },
          { q: "Can the Circle apply for recognition or a scheme for me?", a: "No — applications are made by founders on the official portals. What the Circle can do is connect you with members who have been through it." },
          { q: "How up to date is this guide?", a: <>Every link was last checked on {GUIDE_LAST_CHECKED}. Limits and schemes change, so the official page is always the final word. Spot something out of date? Tell an organizer.</> },
        ]}
      />

      <CtaBand title={<>Don&rsquo;t figure it out <span>alone.</span></>} body="Join the Circle to meet founders who've already been through recognition, schemes and state programmes." href="/join" label="Join the Circle" />

      <div className="container guide-back">
        <Link href="/resources" className="inline-link">← Back to Resources <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
