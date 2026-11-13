import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Ban, Check, ChevronRight, Compass, Handshake, MessagesSquare, Rocket, Sprout, TrendingUp } from "lucide-react";
import Reveal from "@/components/Reveal";
import { CtaBand, FaqSection, StepsSection } from "@/components/PageSections";
import SurrealArt from "@/components/SurrealArt";

export const metadata: Metadata = {
  title: "Circle Connect: Find Your Next Customer",
  description: "A guided, consent-first program that helps founders in the Circle find the right next customer conversation: clearer targeting, practical guidance and opt-in introductions.",
};

const STEPS = [
  { title: "Tell us what you need", body: "A 3–5 minute assessment: what you sell, who buys it, what's in the way and what a good month looks like." },
  { title: "Get a clear next step", body: "A short brief and readiness checklist. Some founders need a sharper target customer before any introduction will help." },
  { title: "Meet people who've opted in", body: "An operator suggests members who've agreed to help. You ask; they decide. Contact is shared only if they accept." },
  { title: "Follow up and learn", body: "Log how it went, in a few taps. We track useful conversations, not how many matches appeared." },
];

const TRACKS = [
  { Icon: Sprout, title: "First Customers", who: "Idea, MVP or up to 10 paying customers", help: "Customer discovery, a sharper target customer, a mentor, first interviews." },
  { Icon: TrendingUp, title: "Growth Pipeline", who: "Already earning revenue", help: "A go-to-market review, offer and message clinics, a sales mentor, relevant introductions." },
  { Icon: Rocket, title: "Market Expansion", who: "Established and moving into a new segment, city or channel", help: "Opt-in connectors, channel partners and people who know the market." },
];

const WILL = [
  "Help you name your best next customer and how to reach them",
  "Suggest people who've explicitly agreed to help, with a reason for each",
  "Ask the other person first, and share contact details only if they accept",
  "Follow up, and count useful conversations rather than matches",
];
const WONT = [
  "Promise customers, meetings, sales or deal value",
  "Sell, export or publish anyone's contact details",
  "Send cold WhatsApp, LinkedIn or email outreach on your behalf",
  "Let payment buy readiness, priority or a verified badge",
];

const WEEKS = [
  { week: "Week 1", theme: "Understand your customer", live: "Discovery and target-customer workshop, a selected Hot Seat", out: "Target-customer canvas, problem statement, interview plan" },
  { week: "Week 2", theme: "Sales messaging", live: "Outreach clinic, B2B and D2C breakouts, mentor office hours", out: "Message draft, discovery script, a simple pipeline" },
  { week: "Week 3", theme: "Relevant connections", live: "Opt-in matching review, Circle Connect Breakfast", out: "Reviewed requests, accepted introductions where available" },
  { week: "Week 4", theme: "Review and improve", live: "Objection clinic, pipeline review, peer accountability", out: "Updated plan, lessons, next 30 days" },
];

export default function CircleConnectPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/programs">Programs</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">Circle Connect</span>
        </nav>
        <div className="page-heading cc-hero">
          <span className="get-badge">Pilot · Bengaluru · members only</span>
          <h1>Find the right next <span>customer conversation.</span></h1>
          <p>Not another random networking contact. Tell us who you want to reach and what&rsquo;s stopping growth. We&rsquo;ll help you get clearer, point you to practical help and, when someone has agreed to it, make a consent-first introduction.</p>
          <div className="hero-cta">
            <Link href="/member/customer-growth" className="button button-red">Find customer connections <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <a href="#how" className="button button-light">How it works</a>
            <SurrealArt name="customer" className="heading-art" />
          </div>
        </div>
      </div>

      <div id="how">
        <StepsSection id="cc-steps-heading" eyebrow="HOW IT WORKS" title="Diagnose, prepare, connect, follow up." description="Every introduction is reviewed by a person and accepted by the other side before any contact details move." steps={STEPS} />
      </div>

      <section className="section-pad page-section tone-white" aria-labelledby="tracks-heading">
        <div className="container">
          <Reveal><div className="section-heading"><span className="eyebrow">THREE TRACKS</span><h2 id="tracks-heading">Help that fits <span className="text-red">where you are.</span></h2><p>We branch by business model too: B2B founders get asked about decision-makers, D2C founders about channels and repeat purchase, services founders about case studies.</p></div></Reveal>
          <div className="feature-grid cols-3">
            {TRACKS.map(({ Icon, title, who, help }, i) => (
              <Reveal key={title} delay={i * 60}>
                <article className="feature-card">
                  <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p><strong>{who}.</strong> {help}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad page-section tone-paper" aria-labelledby="cc-will-heading">
        <div className="container">
          <Reveal><div className="section-heading"><span className="eyebrow">WHAT TO EXPECT</span><h2 id="cc-will-heading">Clear about what we do — <span className="text-red">and what we don&rsquo;t.</span></h2></div></Reveal>
          <div className="feature-grid cols-2">
            <article className="feature-card will-card"><span className="feature-icon"><Handshake size={22} aria-hidden="true" /></span><h3>Circle Connect will</h3><ul>{WILL.map((x) => <li key={x}><Check size={16} aria-hidden="true" />{x}</li>)}</ul></article>
            <article className="feature-card will-card wont"><span className="feature-icon"><Ban size={22} aria-hidden="true" /></span><h3>Circle Connect won&rsquo;t</h3><ul>{WONT.map((x) => <li key={x}><Ban size={15} aria-hidden="true" />{x}</li>)}</ul></article>
          </div>
        </div>
      </section>

      <section className="section-pad page-section tone-white" id="first-10" aria-labelledby="first10-heading">
        <div className="container">
          <Reveal><div className="section-heading"><span className="eyebrow">PLANNED PILOT</span><h2 id="first10-heading">First 10 Customers <span className="text-red">Circle.</span></h2><p>A four-week cohort for about 20–30 Bengaluru founders. The name is an aspiration: ten customers are not promised. Dates will be announced to members first.</p></div></Reveal>
          <div className="tool-table-wrap">
            <table className="cc-table cc-weeks">
              <caption className="visually-hidden">The four weeks of the pilot</caption>
              <thead><tr><th scope="col">Week</th><th scope="col">Theme</th><th scope="col">Live activity</th><th scope="col">You leave with</th></tr></thead>
              <tbody>{WEEKS.map((w) => <tr key={w.week}><th scope="row">{w.week}</th><td><strong>{w.theme}</strong></td><td>{w.live}</td><td>{w.out}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-pad page-section tone-paper" aria-labelledby="give-heading">
        <div className="container cc-give">
          <Reveal>
            <div>
              <span className="eyebrow">HELP ANOTHER FOUNDER</span>
              <h2 id="give-heading">Could you be the right <span className="text-red">next conversation?</span></h2>
              <p>Members can offer to help as a potential buyer, a connector, a go-to-market mentor or a channel partner. It&rsquo;s off until you switch it on, you set a monthly limit, and you decide on every request.</p>
              <Link href="/member/customer-growth/preferences" className="button button-light">Offer to help <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </Reveal>
          <ul className="cc-give-list">
            <li><MessagesSquare size={20} aria-hidden="true" /><span><strong>Minimal requests.</strong> Who, what and why — no cold pitch.</span></li>
            <li><Compass size={20} aria-hidden="true" /><span><strong>Your call.</strong> Accept, ask a question, decline or pause.</span></li>
            <li><Ban size={20} aria-hidden="true" /><span><strong>No spam.</strong> Block a sender and they can&rsquo;t reach you again.</span></li>
          </ul>
        </div>
      </section>

      <FaqSection
        id="cc-faq-heading"
        title={<>About <span className="text-red">Circle Connect.</span></>}
        items={[
          { q: "Is it free?", a: "Yes for members during the pilot. Any future Premium option would never buy readiness, priority over consent, or a verified badge." },
          { q: "Who sees my answers?", a: "You and Circle Connect operators. If you ask for an introduction, the person you asked sees your offering and your ask — and your email only if they accept." },
          { q: "What if there's no good match?", a: "We'll say so. We only suggest people who've opted in, and we won't invent contacts. You'll still get practical next steps: a Hot Seat, a mentor or a workshop." },
          { q: "Do you send messages for me?", a: "No. Everything happens inside the member portal during the pilot. Nothing is sent by email or WhatsApp on your behalf." },
          { q: "Is this a sales marketplace?", a: "No. It's a guided support program. Matching an industry is not the same as wanting to buy, so every introduction starts with the other person's yes." },
        ]}
      />

      <CtaBand title={<>Start with the right <span>conversation.</span></>} body="Take the 3–5 minute assessment. It saves as you go." href="/member/customer-growth" label="Find customer connections" />
    </div>
  );
}
