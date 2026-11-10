import Link from "next/link";
import { ArrowUpRight, Check, ClipboardCheck, Coffee, GraduationCap, Lightbulb, MessageSquare, Presentation, Sparkles, Target, UsersRound, Clock3 } from "lucide-react";
import Reveal from "@/components/Reveal";
import { CtaBand, FaqSection, StepsSection } from "@/components/PageSections";
import { programs } from "@/lib/content";
import { isPreviewMode } from "@/lib/preview";
import Image from "next/image";

export const metadata = { title: "Founder Programs" };

const ICONS = [Coffee, Lightbulb, UsersRound, MessageSquare, GraduationCap, Presentation];

const TAKE_PART = [
  { title: "Join the Circle", body: "Create your free member account with Google." },
  { title: "Pick what fits", body: "Breakfast to meet people, Hot Seat to solve something, After Hours to belong." },
  { title: "Get the invite", body: "Dates and hosts are shared with members when each gathering is confirmed." },
  { title: "Show up, give back", body: "Come ready to share honestly — and to help the next founder with what you've learned." },
];

export default function ProgramsPage() {
  const shown = programs.filter((p) => isPreviewMode || p.launch);
  const detailed = programs.filter((p) => p.launch && p.howItRuns);

  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">RECURRING FOUNDER EXPERIENCES</span>
          <h1>Not just events. <span>Programs with purpose.</span></h1>
          <p>{isPreviewMode ? "Proposed formats that turn the energy of a founder community into learning, collaboration and practical support." : "Formats that turn the energy of a founder community into learning, collaboration and practical support."}</p>
          <Image src="/illustrations/founder-hot-seat.webp" alt="" width={1254} height={1254} sizes="(max-width: 600px) 220px, (max-width: 860px) 260px, 380px" className="heading-art heading-art-img" priority />
        </div>
        <div className="program-page-grid">
          {shown.map((p, i) => {
            const Icon = ICONS[i] ?? UsersRound;
            return (
              <article key={p.slug} className="program-page-card">
                <div className="program-page-card-head"><span className="pill-soft">{p.category}</span><span>0{i + 1}</span></div>
                <div className="icon-box"><Icon size={27} aria-hidden="true" /></div>
                <h2>{p.name}</h2>
                <p>{p.description}</p>
                <div className="program-meta"><strong>{isPreviewMode ? p.format : p.publicFormat}</strong><span>{p.audience}</span></div>
                {p.howItRuns && <a href={`#${p.slug}`} className="inline-link program-more">How it works <ArrowUpRight size={14} aria-hidden="true" /></a>}
              </article>
            );
          })}
        </div>
        <Link href="/programs/pitch-ready" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><ClipboardCheck size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <span className="get-badge"><Clock3 size={12} aria-hidden="true" /> Planned</span>
            <strong>Pitch Ready</strong>
            <span>Peer application reviews, mock pitches and weekly working sessions for founders applying to accelerators or raising a first round.</span>
          </span>
          <span className="featured-guide-cta">See the plan <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        {isPreviewMode && <div className="notice-box">All program dates, hosts, availability and eligibility remain to be approved by Founders Circle leadership.</div>}
      </div>

      <section className="section-pad page-section tone-paper" aria-label="Programs in detail">
        <div className="container program-details">
          {detailed.map((p, i) => {
            const Icon = ICONS[i] ?? UsersRound;
            return (
              // Anchor target sits outside the animated Reveal, so jump links land precisely.
              <div key={p.slug} id={p.slug}>
              <Reveal>
                <article className="program-detail" aria-labelledby={`${p.slug}-title`}>
                  <div className="program-detail-head">
                    <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                    <span className="eyebrow">{p.category}</span>
                    <h2 id={`${p.slug}-title`}>{p.name}</h2>
                    <p>{p.description}</p>
                    <dl className="program-facts">
                      <div><dt><UsersRound size={15} aria-hidden="true" /> Format</dt><dd>{p.publicFormat}</dd></div>
                      <div><dt><Target size={15} aria-hidden="true" /> Best for</dt><dd>{p.audience}</dd></div>
                    </dl>
                  </div>
                  <div className="program-detail-body">
                    <h3>How it runs</h3>
                    <ul>
                      {p.howItRuns!.map((step) => <li key={step}><Check size={16} aria-hidden="true" />{step}</li>)}
                    </ul>
                    <div className="program-takeaway">
                      <Sparkles size={18} aria-hidden="true" />
                      <span><strong>You leave with</strong>{p.takeaway}</span>
                    </div>
                  </div>
                </article>
              </Reveal>
              </div>
            );
          })}
        </div>
      </section>

      <StepsSection
        id="take-part-heading"
        eyebrow="HOW TO TAKE PART"
        title="From joining to your first session."
        description="Every program is for members, so the people in the room are founders who've chosen to be there."
        steps={TAKE_PART}
      />

      <FaqSection
        id="programs-faq-heading"
        title={<>About <span className="text-red">programs.</span></>}
        items={[
          { q: "Do I need to be verified to take part?", a: "Programs are for members. Verification is free and helps others know who they're talking to, so we encourage every founder to get verified." },
          { q: "What should I prepare for a Hot Seat?", a: "A real, current challenge you're happy to talk about openly, and a little context so others can help. That's it — no slides needed." },
          { q: "How often do programs run?", a: "Dates are set by organizers and shared with members as each gathering is confirmed." },
          { q: "Can I suggest a new format?", a: <>Yes. The best programs come from members. Tell an organizer what you&rsquo;d like to see, or <Link href="/join">join and get involved</Link>.</> },
        ]}
      />

      <CtaBand title={<>Find the format <span>that fits you.</span></>} body="Join for free and hear about the next breakfast, hot seat and after-hours first." href="/join" label="Join and get involved" />
    </div>
  );
}
