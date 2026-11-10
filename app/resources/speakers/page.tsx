import type { Metadata } from "next";
import { Accessibility, Clock, Flame, Hammer, MessagesSquare, Target, Users } from "lucide-react";
import { ContributeSection, ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection, FeatureSection, StorySection } from "@/components/PageSections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Speakers",
  description: "Speaking at Founders Circle: honest, practical sessions from founders and operators — firesides, workshops, roundtables and office hours.",
};

const PATH = "/resources/speakers";

const FORMATS = [
  { Icon: Flame, title: "Founder fireside", body: "A candid conversation about real decisions and trade-offs — not a pitch for your company." },
  { Icon: Hammer, title: "Practical workshop", body: "A hands-on session where people leave with something they can use straight away." },
  { Icon: Users, title: "Small roundtable", body: "You guide a conversation among founders who share the same challenge." },
  { Icon: Clock, title: "Office hours", body: "Short, focused one-to-one questions with founders who need your experience." },
];

const STANDARD = [
  { Icon: Target, title: "Relevant experience", body: "You've done the thing you're talking about, recently enough for it to still apply." },
  { Icon: MessagesSquare, title: "Generous and specific", body: "Real examples, honest numbers where you can share them, and the parts that didn't work." },
  { Icon: Accessibility, title: "Made for the room", body: "Plain language, time for questions, and a format that suits the people attending." },
];

export default function SpeakersPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="microphone"
        current={PATH}
        eyebrow="RESOURCES · SPEAKERS"
        title={<>Real stories <span>for better rooms.</span></>}
        intro="The Circle's best sessions come from people who explain how a real decision was made — and what they'd do differently."
        ctaLabel="Nominate a speaker"
      />

      <FeatureSection id="formats-heading" eyebrow="SESSION FORMATS" title={<>Insight, <span className="text-red">not a keynote performance.</span></>} description="Pick the format that suits what you know and how you like to share it." items={FORMATS} columns={4} tone="paper" />

      <StorySection id="room-heading" eyebrow="OUR SPEAKER STANDARD" title={<>Make the room better, <span className="text-red">not louder.</span></>} tone="white">
        <p>Organizers look at experience with the topic, the session format, and whether it genuinely serves founders in the room.</p>
        <p>Speakers and dates are announced only once everyone has agreed. Nobody is listed as a speaker on the strength of a nomination alone.</p>
      </StorySection>

      <FeatureSection id="standard-heading" eyebrow="WHAT WE LOOK FOR" title={<>Three things every <span className="text-red">good session has.</span></>} items={STANDARD} tone="paper" />

      <ContributeSection
        kind="speaker"
        path={PATH}
        eyebrow="NOMINATE"
        title="Know someone with a story worth hearing?"
        intro="Suggest a founder, operator or specialist — or yourself — and the specific topic they could help members with."
      />

      <FaqSection
        id="speakers-faq-heading"
        title={<>About <span className="text-red">speaking.</span></>}
        items={[
          { q: "Can I nominate myself?", a: "Yes, please. Tell us the topic and the kind of session you'd like to run." },
          { q: "Will my nominee be told I suggested them?", a: "Only if you're happy for organizers to say so. They'll reach out to the speaker directly before anything is planned." },
          { q: "Can I talk about my product?", a: "Sessions are about experience and decisions, not sales. Mentioning your company where it's part of the story is fine." },
          { q: "How are sessions promoted?", a: "Once a session is agreed, members hear about it first, with the speaker's approved name and description." },
        ]}
      />

      <CtaBand title={<>The best talks come <span>from members.</span></>} body="Nominate someone — or yourself — for a future Circle session." href="#contribute" label="Nominate a speaker" />
    </div>
  );
}
