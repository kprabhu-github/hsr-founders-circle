import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Check, ChevronRight, ClipboardCheck, Clock3, Mic, Presentation, X } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { PITCH_READY, STATUS_LABELS } from "@/lib/circles";
import Illustration from "@/components/Illustration";

export const metadata: Metadata = {
  title: "Pitch Ready",
  description: "A planned Founders Circle program: peer application reviews, mock pitches and weekly working sessions for founders applying to accelerators or raising a first round.",
};

const TRACK_ICONS = [ClipboardCheck, Mic, Presentation, BookOpen];

const STEPS = [
  { title: "Tell us what you're applying for", body: "The accelerator, the deadline, or the round you're preparing. Members only." },
  { title: "Share your draft", body: "Your application answers or deck, shared only with the reviewers matched to you." },
  { title: "Get two honest reviews", body: "Written notes from founders who've been through something similar." },
  { title: "Pitch it out loud", body: "A mock session with tough questions, then one more pass before you submit." },
];

export default function PitchReadyPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/programs">Programs</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">Pitch Ready</span>
        </nav>
        <div className="page-heading has-art">
          <span className="get-badge"><Clock3 size={12} aria-hidden="true" /> {STATUS_LABELS[PITCH_READY.status]} · not yet running</span>
          <h1>Apply with <span>a second pair of eyes.</span></h1>
          <p>Pitch Ready is a planned peer program for founders applying to accelerators or raising a first round. Members who&rsquo;ve been through it review your application, run a mock pitch and tell you what an investor will ask.</p>
          <div className="hero-cta">
            <Link href="/resources/investors" className="button button-red">Investor readiness, available now <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link href="/mentorship/get-a-mentor" className="button button-light">Get a mentor</Link>
          </div>
          <Illustration name="pitch" className="heading-art" />
        </div>
      </div>

      <FeatureSection
        id="pitch-tracks-heading"
        eyebrow="WHAT'S PLANNED"
        title={<>Four ways <span className="text-red">we&rsquo;ll help.</span></>}
        description="Built from what founders who got in say actually made the difference."
        items={PITCH_READY.tracks.map((track, i) => ({ ...track, Icon: TRACK_ICONS[i] ?? ClipboardCheck }))}
        columns={4}
        tone="paper"
      />

      <section className="section-pad page-section tone-white" aria-labelledby="pitch-fit-heading">
        <div className="container">
          <Reveal>
            <SectionHeading eyebrow="IS IT FOR YOU" description="Peer help, clearly labelled. Here's who it suits and what it isn't.">
              <span id="pitch-fit-heading">Honest about <span className="text-red">what it is.</span></span>
            </SectionHeading>
          </Reveal>
          <div className="fit-columns">
            <Reveal>
              <div className="fit-list">
                <h3>Good fit</h3>
                <ul>{PITCH_READY.forWho.map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="fit-list fit-list-muted">
                <h3>What it isn&rsquo;t</h3>
                <ul>{PITCH_READY.notIncluded.map((item) => <li key={item}><X size={16} aria-hidden="true" />{item}</li>)}</ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <StepsSection
        id="pitch-steps-heading"
        eyebrow="HOW IT WILL WORK"
        title="From draft to submit."
        description="The planned flow for each founder, subject to reviewers being available."
        steps={STEPS}
      />

      <FaqSection
        id="pitch-faq-heading"
        title={<>About <span className="text-red">Pitch Ready.</span></>}
        items={[
          { q: "When does it start?", a: "When we have enough reviewers who've been through accelerators or raised, so every applicant gets real feedback. Members will hear first." },
          { q: "Will this get me into YC or another accelerator?", a: "No one can promise that. We can help you say clearly what you're building and why now, which is what reviewers look for." },
          { q: "Is my application kept private?", a: "Yes. Only the reviewers matched to you see it, and they agree to keep it confidential." },
          { q: "What can I do right now?", a: <>Use <Link href="/resources/investors">investor readiness</Link>, ask for a <Link href="/mentorship/get-a-mentor">mentor</Link>, or try the <Link href="/resources/tools">founder tools</Link>.</> },
          { q: "I've been through an accelerator. Can I review?", a: <>Please. <Link href="/mentorship/become-a-mentor">Apply to mentor</Link> and mention Pitch Ready.</> },
        ]}
      />

      <CtaBand title={<>Be first in line <span>for Pitch Ready.</span></>} body="Join for free. Members hear first when reviews open." href="/join" label="Join the Circle" />
    </div>
  );
}
