import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Banknote, Code2, ExternalLink, Handshake, Landmark, Lightbulb, MessagesSquare, Scale, Target, TrendingUp, UsersRound } from "lucide-react";
import Reveal from "@/components/Reveal";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { AlreadyOpenNotice, MentorshipRequestForm } from "@/components/MentorForms";
import MentorshipSignIn from "@/components/MentorshipSignIn";
import { getCurrentMember } from "@/lib/auth/session";
import { findOpenMentorshipRequest } from "@/lib/mentorship";
import Illustration from "@/components/Illustration";

// Per-member content (sign-in state, open application): never cache.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get a Mentor",
  description: "Stuck on something? Ask the Circle for a mentor who has faced the same problem — matched by organizers, with your privacy protected.",
};

const PATH = "/mentorship/get-a-mentor";
const MAARG_URL = "https://maarg.startupindia.gov.in/";

const HELP_WITH = [
  { Icon: Banknote, title: "Raising money", body: "When to raise, how much, from whom — and whether to raise at all." },
  { Icon: Target, title: "First customers", body: "Finding them, pricing, closing the first deals and learning from the ones you lose." },
  { Icon: UsersRound, title: "Hiring and team", body: "First hires, co-founder questions, culture and letting people go well." },
  { Icon: Code2, title: "Product and tech", body: "What to build next, technical decisions and shipping without breaking things." },
  { Icon: TrendingUp, title: "Finance and growth", body: "Unit economics, runway, cash flow and knowing your numbers." },
  { Icon: Scale, title: "Legal and compliance", body: "Contracts, structure and the government schemes worth applying for." },
];

const HOW_IT_WORKS = [
  { title: "Tell us what you're stuck on", body: "A short description of the problem, your stage and what a good outcome would look like." },
  { title: "An organizer reads it", body: "A real person reads every request and thinks about who could genuinely help." },
  { title: "You both say yes", body: "The organizer suggests a mentor or a Hot Seat. Nothing is shared until you agree." },
  { title: "Meet, then pass it on", body: "Have the conversation. One day, help the next founder with what you learned." },
];

async function FormArea() {
  const member = await getCurrentMember();
  if (!member) return <MentorshipSignIn next={PATH} action="ask for a mentor" />;
  const open = await findOpenMentorshipRequest(member.id);
  if (open) return <AlreadyOpenNotice title="You already have an open request." body="Organizers are working on your current request. Once it's matched or closed, you can ask for help with something new." />;
  return <MentorshipRequestForm />;
}

export default function GetAMentorPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">MENTORSHIP · GET A MENTOR</span>
          <h1>Stuck on something? <span>Talk to someone who&rsquo;s been there.</span></h1>
          <p>Tell the Circle what you&rsquo;re working through. Organizers will find a mentor or a Founder Hot Seat that fits — and nothing is shared without your say-so.</p>
          <div className="hero-cta">
            <a href="#ask" className="button button-red">Ask for a mentor <ArrowUpRight size={16} aria-hidden="true" /></a>
            <Link href="/mentorship/become-a-mentor" className="button button-light">Want to mentor instead?</Link>
          </div>
          <Illustration name="videoCall" className="heading-art" />
        </div>
      </div>

      <FeatureSection id="help-heading" eyebrow="WHAT MENTORS HELP WITH" title={<>The problems that <span className="text-red">keep founders up at night.</span></>} items={HELP_WITH} tone="paper" />

      <section className="section-pad page-section tone-white" aria-labelledby="two-ways-heading">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <span className="eyebrow">TWO WAYS TO GET HELP</span>
              <h2 id="two-ways-heading">One person, <span className="text-red">or a whole table.</span></h2>
            </div>
          </Reveal>
          <div className="feature-grid cols-2">
            <Reveal>
              <article className="feature-card two-way-card">
                <span className="feature-icon"><MessagesSquare size={22} aria-hidden="true" /></span>
                <h3>A 1:1 mentor</h3>
                <p>A focused conversation with one experienced person who has dealt with your exact kind of problem. Best for specific, personal or sensitive questions.</p>
              </article>
            </Reveal>
            <Reveal delay={60}>
              <article className="feature-card two-way-card">
                <span className="feature-icon"><Lightbulb size={22} aria-hidden="true" /></span>
                <h3>A Founder Hot Seat</h3>
                <p>Bring your challenge to a small group of founders who each share what they&rsquo;d do. Best when you want several perspectives at once.</p>
                <Link href="/programs#founder-hot-seat" className="inline-link">How Hot Seats work <ArrowUpRight size={14} aria-hidden="true" /></Link>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <StepsSection id="get-how-heading" eyebrow="HOW IT WORKS" title="From your question to the right person." description="Matched by people who know the community, not by an algorithm." steps={HOW_IT_WORKS} />

      <section className="section-pad page-section tone-paper" id="ask" aria-labelledby="ask-heading">
        <div className="container apply-layout">
          <div className="apply-intro">
            <span className="eyebrow">ASK</span>
            <h2 id="ask-heading" className="story-split-title">Ask for a mentor</h2>
            <p>Takes a few minutes. Only Circle organizers see your request, and your contact details are shared only once you agree to an introduction.</p>
            <div className="maarg-note">
              <Landmark size={18} aria-hidden="true" />
              <span>
                DPIIT-recognised startup? You can also apply to the government&rsquo;s mentorship portal, MAARG.{" "}
                <a href={MAARG_URL} target="_blank" rel="noopener noreferrer" className="guide-link">MAARG <ExternalLink size={13} aria-hidden="true" /><span className="visually-hidden"> (official site, opens in a new tab)</span></a>
              </span>
            </div>
          </div>
          <FormArea />
        </div>
      </section>

      <FaqSection
        id="get-faq-heading"
        title={<>Mentorship <span className="text-red">questions.</span></>}
        items={[
          { q: "Who can ask for a mentor?", a: <>Any Circle member. You don&rsquo;t need DPIIT recognition or a particular stage — just a real problem you&rsquo;re working on. <Link href="/join">Join for free</Link>.</> },
          { q: "Who sees what I write?", a: "Circle organizers. With your permission, they may share your description with a possible mentor. Your contact details are shared only once you agree to an introduction." },
          { q: "How quickly will I hear back?", a: "Organizers read every request themselves, so it depends on the request and who's available. You'll hear from them before anything is shared." },
          { q: "Can I ask about more than one thing?", a: "Start with your most pressing problem. Once that request is matched or closed, you can ask about the next one." },
          { q: "Is there a cost?", a: "Asking for a mentor through the Circle doesn't cost anything." },
        ]}
      />

      <CtaBand eyebrow="DON'T STAY STUCK" title={<>Someone in the Circle <span>has solved this.</span></>} body="Ask for a mentor — organizers will help you find them." href="#ask" label="Ask for a mentor" />

      <div className="container guide-back">
        <Link href="/mentorship/become-a-mentor" className="inline-link"><Handshake size={15} aria-hidden="true" /> Experienced founder? Become a mentor <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
