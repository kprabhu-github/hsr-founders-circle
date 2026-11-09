import type { Metadata } from "next";
import { Building2, Landmark, Newspaper, Sparkles, TrendingUp } from "lucide-react";
import { ContributeSection, ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Startup News",
  description: "A short, sourced selection of startup developments that matter to founders in Bengaluru and India — explained, not just repeated.",
};

const PATH = "/resources/startup-news";

const COVERAGE = [
  { Icon: TrendingUp, title: "Funding & capital", body: "Who is investing, in which sectors and stages — and what it means for early-stage founders." },
  { Icon: Landmark, title: "Policy & regulation", body: "India-specific rule changes and schemes, explained with a link to the primary source." },
  { Icon: Sparkles, title: "Products & markets", body: "New products, technologies and business models worth paying attention to." },
  { Icon: Building2, title: "The local ecosystem", body: "Incubators, founder programmes and public opportunities, especially around Bengaluru." },
];

const HOW_WE_PUBLISH = [
  { title: "Find a credible source", body: "An official announcement, a filing or a report we can link to — never a rumour or a reposted headline." },
  { title: "Check it", body: "Confirm the facts and the date. If something can't be verified, it doesn't go out." },
  { title: "Explain why it matters", body: "A short summary in plain language, plus what it actually means for a founder." },
  { title: "Credit and date it", body: "Every story shows its source, its date and who wrote the summary." },
];

export default function StartupNewsPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="news"
        current={PATH}
        eyebrow="RESOURCES · STARTUP NEWS"
        title={<>The signal <span>behind the headlines.</span></>}
        intro="Not a feed of everything that happened today. A short, sourced selection of what matters to founders — and why."
        ctaLabel="Suggest a story"
      />

      <div className="container">
        <div className="resource-status">
          <Newspaper size={20} aria-hidden="true" />
          <span><strong>The first stories are being prepared.</strong> Members can already suggest developments worth explaining — see below.</span>
        </div>
      </div>

      <FeatureSection id="coverage-heading" eyebrow="WHAT WE COVER" title={<>Four kinds of news <span className="text-red">founders can use.</span></>} items={COVERAGE} columns={4} tone="paper" />
      <StepsSection id="publish-heading" eyebrow="HOW WE PUBLISH" title="Read it. Check it. Explain why it matters." description="Curated news is a commitment, not an automated stream. Fewer stories, every one worth your time." steps={HOW_WE_PUBLISH} />

      <ContributeSection
        kind="news"
        path={PATH}
        eyebrow="CONTRIBUTE"
        title="Seen something founders should know?"
        intro="Share an official announcement, a credible report or a first-hand community update. Editors check every suggestion before anything is written."
      />

      <FaqSection
        id="news-faq-heading"
        title={<>About <span className="text-red">Startup News.</span></>}
        items={[
          { q: "Why not just share every startup headline?", a: "There's plenty of that already. Founders tell us they want fewer stories with clear context — so that's what this page is for." },
          { q: "Will you publish funding numbers?", a: "Only when there's a reliable public source, and always with a date, so old numbers aren't mistaken for current ones." },
          { q: "Is any of this written by AI?", a: "No. Stories are chosen, checked and summarised by people, and each one is credited." },
          { q: "Can I suggest news about my own company?", a: "Yes — tell us it's yours. Editors decide whether it's useful to other founders; it won't be published as an advert." },
        ]}
      />

      <CtaBand title={<>Stay close to <span>what matters.</span></>} body="Members hear about new stories first. Joining is free." href="/join" label="Join the Circle" />
    </div>
  );
}
