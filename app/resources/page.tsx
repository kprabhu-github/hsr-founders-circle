import Link from "next/link";
import { ArrowUpRight, BookOpen, Check, GraduationCap, Landmark, Mic, Newspaper, PenLine, Presentation, Rocket, UsersRound, Wrench } from "lucide-react";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "Founder Resources" };

const RESOURCES = [
  { Icon: Newspaper, title: "Startup News", text: "Useful founder ecosystem updates, once an editorial publishing workflow is established." },
  { Icon: BookOpen, title: "Founder Blogs", text: "Actionable perspectives from builders and approved community contributors." },
  { Icon: UsersRound, title: "Investor Connect", text: "Carefully managed introductions with privacy and eligibility safeguards." },
  { Icon: GraduationCap, title: "Mentors", text: "Verified mentor profiles, office hours and practical guidance." },
  { Icon: Presentation, title: "Speakers", text: "Event speaker profiles, invitations and session highlights." },
  { Icon: Rocket, title: "Startup Toolkits", text: "Practical templates, learning resources and playbooks." },
];

const CONTRIBUTE = [
  { Icon: PenLine, title: "Write a founder guide", body: "Turn something you learned the hard way into a short, practical guide for the next founder." },
  { Icon: Wrench, title: "Share a template", body: "Hiring plans, pitch outlines, pricing sheets — the tools you wish you'd had on day one." },
  { Icon: GraduationCap, title: "Become a mentor", body: "Offer a little time to founders facing problems you've already solved." },
  { Icon: Mic, title: "Speak at a gathering", body: "Lead a practical session at a breakfast, hot seat or workshop." },
];

const REVIEW_STEPS = [
  { title: "Written by builders", body: "Resources come from founders and practitioners in the Circle, not content farms." },
  { title: "Reviewed before publishing", body: "Organizers check every piece is practical, accurate and free of hidden sales pitches." },
  { title: "Clearly credited", body: "You'll always know who wrote it — and whether anything is sponsored." },
  { title: "Kept up to date", body: "Outdated advice is updated or removed, so the library stays useful." },
];

export default function ResourcesPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">RESOURCES HUB</span>
          <h1>Learn, share and <span>keep building.</span></h1>
          <p>
            {isPreviewMode
              ? "Resources will be published after editorial review and member permissions are defined. These are proposed categories, not a live library."
              : "We're building this library with members. Here's what's on the way — and how you can help shape it."}
          </p>
        </div>
        <Link href="/resources/government-support" className="featured-guide">
          <span className="featured-guide-icon"><Landmark size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <span className="get-badge get-badge-live"><Check size={12} aria-hidden="true" /> Available now</span>
            <strong>Government support for founders</strong>
            <span>DPIIT recognition, funding schemes, official mentorship and Karnataka startup support — in plain language, with links to the official sources.</span>
          </span>
          <span className="featured-guide-cta">Read the guide <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>
        <div className="values-grid resources-grid" id="guides">
          {RESOURCES.map(({ Icon, title, text }) => (
            <article key={title}>
              <Icon size={27} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
              {!isPreviewMode && <span className="get-badge resource-badge">Coming soon</span>}
            </article>
          ))}
        </div>
        {isPreviewMode && <div className="notice-box">The included <code>reference-html/resources/</code> folder preserves earlier multipage HTML resource designs for Claude to inspect and migrate.</div>}
      </div>

      <div id="speakers" />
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
        description="How every guide, template and session in the library will be handled."
        steps={REVIEW_STEPS}
      />

      <FaqSection
        id="resources-faq-heading"
        title={<>About <span className="text-red">resources.</span></>}
        items={[
          { q: "When will the library open?", a: "Resources will be added as members contribute and organizers review them. Members hear about new ones first." },
          { q: "Will resources be free?", a: "The library is being built for members. Anything with a cost will be clearly marked before you use it." },
          { q: "How do I contribute a guide or become a mentor?", a: "Join the Circle and tell an organizer what you'd like to share. They'll help shape it and handle the review." },
        ]}
      />

      <CtaBand title={<>Help build <span>the library.</span></>} body="Join the Circle and share what you've learned with the next founder." href="/join" label="Join and help shape it" />
    </div>
  );
}
