import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Ban, Briefcase, Clock, Coffee, Ear, HandHeart, Lightbulb, Lock, MessagesSquare, Presentation, Rocket, ScanSearch, Sprout } from "lucide-react";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { AlreadyOpenNotice, MentorApplicationForm } from "@/components/MentorForms";
import MentorshipSignIn from "@/components/MentorshipSignIn";
import { getCurrentMember } from "@/lib/auth/session";
import { findOpenMentorApplication } from "@/lib/mentorship";
import Illustration from "@/components/Illustration";

// Per-member content (sign-in state, open application): never cache.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Become a Mentor",
  description: "Share what you've learned with Bengaluru founders. Mentor at your own pace through 1:1 conversations, Founder Hot Seats or practical sessions.",
};

const PATH = "/mentorship/become-a-mentor";

const WHO_CAN_MENTOR = [
  { Icon: Rocket, title: "Founders who've built", body: "You've started, grown or sold a company — and learned things the hard way that others can learn faster." },
  { Icon: Briefcase, title: "Operators with depth", body: "You've led sales, product, engineering, hiring, finance or operations, and know what good looks like." },
  { Icon: ScanSearch, title: "Advisors and investors", body: "You've seen many companies up close and can give practical, honest perspective — not just a pitch." },
];

const WAYS_TO_HELP = [
  { Icon: MessagesSquare, title: "1:1 conversations", body: "Meet a founder about one specific problem. One conversation can unblock months." },
  { Icon: Lightbulb, title: "Founder Hot Seats", body: "Join a small group helping one founder work through a real challenge." },
  { Icon: Presentation, title: "Practical sessions", body: "Run a hands-on session on something founders always ask you about." },
  { Icon: Coffee, title: "Just be there", body: "Come to gatherings and be someone founders can approach with a question." },
];

const WHY_MENTOR = [
  { Icon: HandHeart, title: "Give back", body: "Help the next founders the way someone once helped you." },
  { Icon: Sprout, title: "Stay close to what's new", body: "Hear the problems founders are solving right now, before everyone else." },
  { Icon: Clock, title: "Your time, your pace", body: "Choose how much time you give — from about an hour a month." },
];

const HOW_IT_WORKS = [
  { title: "Apply below", body: "Tell us what you know well and how much time you can give. It takes about five minutes." },
  { title: "Talk with an organizer", body: "An organizer reads every application and reaches out to understand how you'd like to help." },
  { title: "Get matched thoughtfully", body: "Organizers introduce you to founders whose problems fit your experience — never at random." },
  { title: "Mentor at your pace", body: "Say yes to the introductions that suit you. You can pause or stop any time." },
];

const MENTOR_PROMISES = [
  { Icon: Ban, title: "No selling", body: "Mentoring is never a sales channel. If a founder wants to work with you, they'll ask." },
  { Icon: Lock, title: "Confidential", body: "What founders share with you stays with you." },
  { Icon: Ear, title: "Honest and kind", body: "Say what you really think, in a way that helps — including \"I don't know\"." },
  { Icon: Clock, title: "Respect their time", body: "Turn up when you say you will, and let organizers know if you need to step back." },
];

async function FormArea() {
  const member = await getCurrentMember();
  if (!member) return <MentorshipSignIn next={PATH} action="apply as a mentor" />;
  const open = await findOpenMentorApplication(member.id);
  if (open) return <AlreadyOpenNotice title="You've already applied." body="Your mentor application is with the organizers. They'll be in touch once they've reviewed it." />;
  return <MentorApplicationForm />;
}

export default function BecomeAMentorPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">MENTORSHIP · BECOME A MENTOR</span>
          <h1>Share what you&rsquo;ve learned. <span>Help a founder go faster.</span></h1>
          <p>Some of the most useful hours in a founder&rsquo;s week are spent talking to someone who&rsquo;s been there. Be that person for someone in the Circle.</p>
          <div className="hero-cta">
            <a href="#apply" className="button button-red">Apply to mentor <ArrowUpRight size={16} aria-hidden="true" /></a>
            <Link href="/mentorship/get-a-mentor" className="button button-light">Looking for a mentor instead?</Link>
          </div>
          <Illustration name="mentor" className="heading-art" />
        </div>
      </div>

      <FeatureSection id="who-mentor-heading" eyebrow="WHO CAN MENTOR" title={<>You don&rsquo;t need a famous exit. <span className="text-red">Just real experience.</span></>} items={WHO_CAN_MENTOR} tone="paper" />
      <FeatureSection id="ways-heading" eyebrow="WAYS TO HELP" title={<>Mentoring, <span className="text-red">your way.</span></>} description="Pick the formats that suit you. Most mentors start with one or two." items={WAYS_TO_HELP} columns={4} />
      <StepsSection id="mentor-how-heading" eyebrow="HOW IT WORKS" title="From application to your first founder." description="Real people at every step — no algorithms deciding who you meet." steps={HOW_IT_WORKS} />
      <FeatureSection id="why-heading" eyebrow="WHY MENTORS JOIN" title={<>What you <span className="text-red">get back.</span></>} items={WHY_MENTOR} tone="paper" />
      <FeatureSection id="promises-heading" eyebrow="THE MENTOR PROMISES" title={<>Four promises <span className="text-red">every mentor makes.</span></>} description="They keep mentoring safe and useful for founders — and you agree to them when you apply." items={MENTOR_PROMISES} columns={4} />

      <section className="section-pad page-section tone-paper" id="apply" aria-labelledby="apply-heading">
        <div className="container apply-layout">
          <div className="apply-intro">
            <span className="eyebrow">APPLY</span>
            <h2 id="apply-heading" className="story-split-title">Apply to mentor</h2>
            <p>Takes about five minutes. Only Circle organizers see your answers, and they&rsquo;ll get in touch before anything else happens.</p>
          </div>
          <FormArea />
        </div>
      </section>

      <FaqSection
        id="mentor-faq-heading"
        title={<>Mentoring <span className="text-red">questions.</span></>}
        items={[
          { q: "How much time does it take?", a: "You choose — from about an hour a month. You can change it, pause or stop whenever you need to." },
          { q: "Do I need to be a Circle member?", a: <>Yes, so organizers and founders know who you are. Joining is free and takes a few seconds with Google. <Link href="/join">Join here</Link>.</> },
          { q: "Will founders get my phone number or email?", a: "Not automatically. Contact details are shared only when you agree to an introduction." },
          { q: "What happens after I apply?", a: "An organizer reads your application and gets in touch to understand how you'd like to help, before any introductions are made." },
          { q: "I want to mentor through the government's programme too.", a: <>You can. Startup India runs its own mentorship portal, MAARG — see our <Link href="/resources/government-support">government support guide</Link>.</> },
        ]}
      />

      <CtaBand title={<>Someone helped you once. <span>Pass it on.</span></>} body="Apply to mentor — it takes about five minutes." href="#apply" label="Apply to mentor" />
    </div>
  );
}
