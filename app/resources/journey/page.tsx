import type { Metadata } from "next";
import Link from "next/link";
import { ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection, StepsSection } from "@/components/PageSections";
import JourneyMap from "@/components/journey/JourneyMap";
import { stageCards } from "@/lib/journey/views";
import { JOURNEY_LAST_REVIEWED } from "@/lib/journey/stages";

export const metadata: Metadata = {
  title: "Founder Journey",
  description: "The seven stages most startups go through, from exploring an idea to growing up, with a practical checklist and the right tools, templates and people for each.",
};

const HOW_TO_USE = [
  { title: "Find your stage", body: "Read the \"you're here if\" line on each stage. Pick the one that sounds most like this week, not the one you hope to be at." },
  { title: "Work the checklist", body: "Each step says why it matters and links to a tool, template or guide that helps. Tick it off when it's done." },
  { title: "Bring it to the Circle", body: "Stuck on a step? Take it to a Hot Seat or ask for a mentor who has already been through it." },
];

export default function JourneyPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="growth"
        current="/resources/journey"
        eyebrow="FOUNDER JOURNEY"
        title={<>Most startups take <span>the same steps.</span></>}
        intro="Seven stages, from exploring an idea to growing up. Find where you are, see what founders usually do next, and use the tools and people that help with each step."
      />
      <div className="container">
        <section aria-labelledby="stages-heading" className="journey-overview">
          <h2 id="stages-heading" className="tool-group-title">The seven stages</h2>
          <JourneyMap stages={stageCards()} />
          <p className="journey-review-note">
            Stages aren&rsquo;t a ladder: skip one, go back, or work on two at once. Company setup often happens alongside the others.
            Guide written by the Founder Circle team, {JOURNEY_LAST_REVIEWED}. It&rsquo;s general guidance, not legal, tax or financial advice.
          </p>
        </section>
      </div>

      <StepsSection id="journey-how-heading" eyebrow="HOW TO USE IT" title="Find your stage, then take the next step." description="Your progress stays in this browser. Nothing is sent to us." steps={HOW_TO_USE} />

      <FaqSection
        id="journey-faq-heading"
        title={<>About the <span className="text-red">journey.</span></>}
        items={[
          { q: "Do I need an account?", a: "No. Ticking steps and choosing your stage works without signing in, and it's saved only in this browser. If you clear your browser data or switch devices, it starts fresh." },
          { q: "What if I'm in two stages at once?", a: "That's normal. Mark the one that takes most of your time this month, and use the other stage's checklist as well." },
          { q: "Something's missing or wrong.", a: <>Tell us. <Link href="/resources/blogs">Pitch a founder piece</Link> on how you handled a step, or <Link href="/join">join the Circle</Link> and suggest it to an organizer.</> },
        ]}
      />

      <CtaBand title={<>Founders a step <span>ahead of you.</span></>} body="Join the Circle to meet founders who've already been through your stage." href="/join" label="Join the Circle" />
    </div>
  );
}
