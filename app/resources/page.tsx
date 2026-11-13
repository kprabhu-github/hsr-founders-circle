import Link from "next/link";
import { ArrowUpRight, BookOpen, Route, Calculator, Check, Clock3, FileText, GraduationCap, HeartHandshake, Landmark, Mic, Newspaper, PenLine, Presentation, Rocket, TrendingUp } from "lucide-react";
import Reveal from "@/components/Reveal";
import { ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";

export const metadata = { title: "Founder Resources" };

type Status = "live" | "open" | "soon";

// Keep each status honest: "live" = usable now, "open" = page live and taking
// contributions but no published content yet, "soon" = no page yet.
const RESOURCES: { Icon: typeof Newspaper; title: string; text: string; href?: string; status: Status; statusLabel: string }[] = [
  { Icon: Newspaper, title: "Startup News", text: "A short, sourced selection of developments that matter to founders — explained, not just repeated.", href: "/resources/startup-news", status: "open", statusLabel: "Open for suggestions" },
  { Icon: BookOpen, title: "Founder Blogs", text: "First-hand stories and playbooks from founders who've actually done the thing.", href: "/resources/blogs", status: "open", statusLabel: "Open for pitches" },
  { Icon: Landmark, title: "Funding Directory", text: "Investors, angel networks, accelerators and government schemes, with deadlines. Checked against each funder's own site.", href: "/resources/funding", status: "live", statusLabel: "Available now" },
  { Icon: TrendingUp, title: "Investor Readiness", text: "Prepare before you pitch, with feedback from founders who've raised.", href: "/resources/investors", status: "live", statusLabel: "Available now" },
  { Icon: GraduationCap, title: "Mentorship", text: "Ask for a mentor who has faced your problem — or offer to mentor yourself.", href: "/mentorship/get-a-mentor", status: "live", statusLabel: "Available now" },
  { Icon: Presentation, title: "Speakers", text: "Honest, practical sessions from founders and operators at Circle gatherings.", href: "/resources/speakers", status: "open", statusLabel: "Open for nominations" },
  { Icon: Calculator, title: "Founder Tools", text: "Score your idea, size your market, check unit economics, plan your launch and more, all in your browser.", href: "/resources/tools", status: "live", statusLabel: "Available now" },
  { Icon: FileText, title: "Founder Templates", text: "Copy-and-adapt drafts: investor updates, pitch outlines, interview scripts, hiring scorecards.", href: "/resources/templates", status: "live", statusLabel: "Available now" },
  { Icon: Rocket, title: "Pitch Ready", text: "Peer application reviews and mock pitches for founders applying to accelerators.", href: "/programs/pitch-ready", status: "soon", statusLabel: "Planned" },
];

const CONTRIBUTE = [
  { Icon: PenLine, title: "Pitch a founder story", body: "Turn something you learned the hard way into a piece for Founder Blogs." },
  { Icon: Newspaper, title: "Suggest a news story", body: "Seen an announcement founders should understand? Suggest it for Startup News." },
  { Icon: GraduationCap, title: "Become a mentor", body: "Offer a little time to founders facing problems you've already solved." },
  { Icon: Mic, title: "Speak at a gathering", body: "Nominate yourself or someone else for a practical session." },
];

const REVIEW_STEPS = [
  { title: "Written by builders", body: "Resources come from founders and practitioners in the Circle, not content farms." },
  { title: "Reviewed before publishing", body: "Organizers check every piece is practical, accurate and free of hidden sales pitches." },
  { title: "Clearly credited", body: "You'll always know who wrote it — and whether anything is sponsored." },
  { title: "Kept up to date", body: "Outdated advice is updated or removed, so the library stays useful." },
];

function StatusBadge({ status, label }: { status: Status; label: string }) {
  const Icon = status === "soon" ? Clock3 : Check;
  return <span className={`get-badge resource-badge ${status === "live" ? "get-badge-live" : status === "open" ? "badge-open" : ""}`}><Icon size={12} aria-hidden="true" /> {label}</span>;
}

export default function ResourcesPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="conversation"
        current="/resources"
        eyebrow="RESOURCES HUB"
        title={<>Learn, share and <span>keep building.</span></>}
        intro="Guides, mentorship and founder-written resources — built with members, reviewed by people, and honest about what's ready."
      />

      <div className="container">
        <Link href="/resources/government-support" className="featured-guide glow-surface">
          <span className="featured-guide-icon"><Landmark size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <span className="get-badge get-badge-live"><Check size={12} aria-hidden="true" /> Available now</span>
            <strong>Government support for founders</strong>
            <span>DPIIT recognition, funding schemes, official mentorship and Karnataka startup support — in plain language, with links to the official sources.</span>
          </span>
          <span className="featured-guide-cta">Read the guide <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link href="/resources/journey" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><Route size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <span className="get-badge get-badge-live"><Check size={12} aria-hidden="true" /> Available now</span>
            <strong>Founder journey</strong>
            <span>Seven stages most startups go through, from idea to growing up. Find yours and work through a short checklist with the right tools and people.</span>
          </span>
          <span className="featured-guide-cta">Find your stage <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link href="/mentorship/get-a-mentor" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><HeartHandshake size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <span className="get-badge get-badge-live"><Check size={12} aria-hidden="true" /> Available now</span>
            <strong>Mentorship</strong>
            <span>Stuck on something? Ask for a mentor who has faced the same problem — or apply to mentor other founders yourself.</span>
          </span>
          <span className="featured-guide-cta">Get a mentor <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>

        <div className="resource-card-grid" id="guides">
          {RESOURCES.map(({ Icon, title, text, href, status, statusLabel }, i) => {
            const body = (
              <>
                <Icon size={27} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="resource-card-foot">
                  <StatusBadge status={status} label={statusLabel} />
                  {href && <ArrowUpRight size={18} aria-hidden="true" className="resource-card-arrow" />}
                </span>
              </>
            );
            return (
              <Reveal key={title} delay={i * 40}>
                {href ? <Link href={href} className="resource-card">{body}</Link> : <article className="resource-card is-static">{body}</article>}
              </Reveal>
            );
          })}
        </div>
      </div>

      <FeatureSection
        id="contribute-heading"
        eyebrow="CONTRIBUTE"
        title={<>The best resources <span className="text-red">come from members.</span></>}
        description="If you've built something, you know something another founder needs. Here's how to share it."
        items={CONTRIBUTE}
        columns={4}
        tone="paper"
      />

      <StepsSection
        id="review-heading"
        eyebrow="OUR STANDARD"
        title="Practical, honest and credited."
        description="How every guide, story and session in the library is handled."
        steps={REVIEW_STEPS}
      />

      <FaqSection
        id="resources-faq-heading"
        title={<>About <span className="text-red">resources.</span></>}
        items={[
          { q: "Why are some sections still empty?", a: "We'd rather publish a few things that are checked and genuinely useful than fill pages for the sake of it. Each section opens for contributions first." },
          { q: "How do I contribute?", a: <>Pick the section: <Link href="/resources/blogs">pitch a story</Link>, <Link href="/resources/startup-news">suggest news</Link>, <Link href="/resources/speakers">nominate a speaker</Link> or <Link href="/mentorship/become-a-mentor">apply to mentor</Link>. Each has a short form for members.</> },
          { q: "Will resources be free?", a: "The library is being built for members. Anything with a cost will be clearly marked before you use it." },
        ]}
      />

      <CtaBand title={<>Help build <span>the library.</span></>} body="Join the Circle and share what you've learned with the next founder." href="/join" label="Join and help shape it" />
    </div>
  );
}
