import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Ban, Check, Handshake, Landmark, Lightbulb, MessagesSquare, ShieldCheck, Target } from "lucide-react";
import Reveal from "@/components/Reveal";
import { ContributeSection, ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection, StepsSection } from "@/components/PageSections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Investor Readiness",
  description: "Prepare before you pitch: practical investor-readiness support for founders in the Circle — pitch feedback, Hot Seats and thoughtful, consent-based introductions.",
};

const PATH = "/resources/investors";

const READINESS = [
  { title: "Know what you need", body: "How much runway, capital or strategic help does the company really need — and is outside money the right answer?" },
  { title: "Prepare your story", body: "A short, honest narrative built on traction, the business model and assumptions you can defend." },
  { title: "Find the right fit", body: "Learn which investors back your sector, stage and location before asking anyone for a meeting." },
  { title: "Ask for introductions thoughtfully", body: "Warm, consent-based introductions when there's real fit — not a spreadsheet of cold contacts." },
];

// The Raise Kit: the tools in the order a founder needs them.
const RAISE_KIT = [
  { stage: "The numbers", tools: [["raise-model", "Raise and runway model"], ["dilution", "Round dilution calculator"]] },
  { stage: "The story", tools: [["business-plan", "Business plan writer"], ["pitch-deck", "Pitch deck drafter"]] },
  { stage: "The fit", tools: [["investor-fit", "Investor-fit brief"], ["pitch-coach", "Pitch coach"]] },
  { stage: "Diligence and terms", tools: [["data-room", "Data room checklist"], ["term-explainer", "Term sheet explainer"]] },
  { stage: "After the round", tools: [["investor-update", "Investor update writer"]] },
] as const;

const WILL = [
  "Give honest feedback on your pitch and plan from founders who've raised",
  "Bring your fundraising question to a Founder Hot Seat",
  "Point you to schemes and programmes that fit your stage",
  "Suggest introductions when there's genuine fit — and both sides agree",
];
const WONT = [
  "Promise funding, meetings or term sheets",
  "Publish or share investors' contact details",
  "Give investment, legal or tax advice",
  "Push you to raise before you're ready",
];

export default function InvestorsPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="pitch"
        current={PATH}
        eyebrow="RESOURCES · INVESTORS"
        title={<>Prepare <span>before you pitch.</span></>}
        intro="A warm introduction isn't the starting point. The Circle helps founders get ready first — so when the right conversation happens, it counts."
        ctaLabel="Ask for readiness support"
      />

      <StepsSection id="readiness-heading" eyebrow="FOUNDER READINESS" title="Four steps before the first meeting." description="Most fundraising problems start long before the pitch. Work through these with people who've been there." steps={READINESS} />

      <section className="section-pad page-section tone-white" aria-labelledby="raise-kit-heading">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <span className="eyebrow">THE RAISE KIT</span>
              <h2 id="raise-kit-heading">Free tools, <span className="text-red">in the order you need them.</span></h2>
              <p>Each tool picks up the numbers and story you entered in the last one, saved in your own browser. The writing tools use AI and are free for members.</p>
            </div>
          </Reveal>
          <ol className="raise-kit-steps">
            {RAISE_KIT.map((step, i) => (
              <li key={step.stage}>
                <span className="raise-kit-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{step.stage}</h3>
                <ul>
                  {step.tools.map(([slug, title]) => (
                    <li key={slug}><Link href={`/resources/tools/${slug}`}>{title}<ArrowUpRight size={15} aria-hidden="true" /></Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className="raise-kit-credit">Adapted for Indian founders from the open-source <a href="https://github.com/Jakeschincariol/seed-skill" target="_blank" rel="noopener noreferrer">Seed skill</a> (MIT licence). We left out its automated investor emails: introductions here stay warm and consent-based.</p>
        </div>
      </section>

      <section className="section-pad page-section tone-paper" aria-labelledby="will-heading">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <span className="eyebrow">WHAT TO EXPECT</span>
              <h2 id="will-heading">Clear about what we do — <span className="text-red">and what we don&rsquo;t.</span></h2>
            </div>
          </Reveal>
          <div className="feature-grid cols-2">
            <Reveal>
              <article className="feature-card will-card">
                <span className="feature-icon"><Handshake size={22} aria-hidden="true" /></span>
                <h3>What the Circle will do</h3>
                <ul>{WILL.map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul>
              </article>
            </Reveal>
            <Reveal delay={60}>
              <article className="feature-card will-card wont">
                <span className="feature-icon"><Ban size={22} aria-hidden="true" /></span>
                <h3>What the Circle won&rsquo;t do</h3>
                <ul>{WONT.map((item) => <li key={item}><Ban size={15} aria-hidden="true" />{item}</li>)}</ul>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad page-section tone-white" aria-labelledby="ways-heading">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <span className="eyebrow">WAYS TO GET READY</span>
              <h2 id="ways-heading">Better fit. <span className="text-red">Fewer cold introductions.</span></h2>
            </div>
          </Reveal>
          <div className="feature-grid cols-3">
            {[
              { Icon: MessagesSquare, title: "Pitch feedback", body: "Practise with founders who've raised, and hear the questions investors will actually ask.", href: "/mentorship/get-a-mentor", link: "Ask for a mentor" },
              { Icon: Lightbulb, title: "Fundraising Hot Seat", body: "Bring one hard fundraising question to a small group and leave with options.", href: "/programs#founder-hot-seat", link: "How Hot Seats work" },
              { Icon: Target, title: "Government funding", body: "Seed Fund, Fund of Funds and other schemes — and whether any fit your stage.", href: "/resources/government-support", link: "Read the guide" },
            ].map(({ Icon, title, body, href, link }, i) => (
              <Reveal key={title} delay={i * 60}>
                <article className="feature-card two-way-card">
                  <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                  <Link href={href} className="inline-link">{link}</Link>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="container funding-crosslink">
        <Link href="/resources/funding" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><Landmark size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>Funding directory</strong>
            <span>VCs, angel networks, accelerators and government schemes for Indian founders, with what each funds and when applications close.</span>
          </span>
          <span className="featured-guide-cta">Browse funders <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
      </div>

      <ContributeSection
        kind="investor"
        path={PATH}
        eyebrow="ASK FOR SUPPORT"
        title="Looking for investor-readiness help?"
        intro="Tell organizers where the company is and what you need. They'll suggest a sensible next step — feedback, a Hot Seat, or an introduction when there's real fit."
      />

      <FaqSection
        id="investors-faq-heading"
        title={<>About <span className="text-red">investor support.</span></>}
        items={[
          { q: "Can the Circle introduce me to investors?", a: "Sometimes — when there's genuine fit and both sides agree. Introductions follow preparation, not the other way round." },
          { q: "Do I need to share my financials?", a: "No confidential numbers are needed to ask for support. Share what you're comfortable with; you can go deeper with a mentor later." },
          { q: "Is this investment advice?", a: <>No. The Circle shares founder experience, not financial, legal or tax advice. <ShieldCheck size={14} aria-hidden="true" className="inline-icon" /> For official schemes, see the <Link href="/resources/government-support">government support guide</Link>.</> },
          { q: "I'm an investor. How can I help?", a: <>We&rsquo;d love investors who can give practical feedback. <Link href="/mentorship/become-a-mentor">Apply to mentor</Link> and mention how you&rsquo;d like to help.</> },
        ]}
      />

      <CtaBand title={<>Get ready first. <span>Then pitch.</span></>} body="Ask for readiness support — organizers will help you find the right next step." href="#contribute" label="Ask for support" />
    </div>
  );
}
