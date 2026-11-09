import type { Metadata } from "next";
import Link from "next/link";
import { ResourceHero } from "@/components/ResourcePage";
import { CompanyTypeFinder, DpiitChecker, RunwayCalculator } from "@/components/FounderTools";
import { CtaBand, FaqSection } from "@/components/PageSections";
import { DPIIT_LINKS } from "@/lib/government-support";
import { IDEA_TOOLS, type IdeaToolMeta } from "@/lib/idea-tools/registry";
import { ArrowUpRight } from "lucide-react";

const GROUPS: IdeaToolMeta["group"][] = ["Test the idea", "Research the market", "Do the numbers", "Plan the build"];

export const metadata: Metadata = {
  title: "Founder Tools",
  description: "Free tools for Indian founders: score your idea, size your market, check unit economics, estimate MVP cost, plan your launch, find your company type and check DPIIT eligibility. Nothing you enter leaves your browser.",
};

export default function ToolsPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="tools"
        current="/resources/tools"
        eyebrow="FOUNDER TOOLS"
        title={<>Quick answers <span>to early questions.</span></>}
        intro="Small tools for decisions every founder faces early on, from testing an idea to registering the company. They're free, need no sign-in, and keep everything you type in your own browser."
      />
      <div className="container">
        {GROUPS.map((group) => (
          <section key={group} className="tool-group" aria-labelledby={`group-${group}`}>
            <h2 id={`group-${group}`} className="tool-group-title">{group}</h2>
            <div className="resource-card-grid">
              {IDEA_TOOLS.filter((t) => t.group === group).map((t) => (
                <Link key={t.slug} href={`/resources/tools/${t.slug}`} className="resource-card">
                  <h3>{t.title}</h3>
                  {t.needs && <span className="tool-card-tag">{t.needs === "ai" ? "AI · members" : "Reddit · members"}</span>}
                  <p>{t.short}</p>
                  <span className="resource-card-foot"><span className="tool-card-cta">Open tool</span><ArrowUpRight size={18} aria-hidden="true" className="resource-card-arrow" /></span>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <h2 className="tool-group-title">Set up the company</h2>
      </div>
      <div className="container tool-stack">
        <nav className="tool-jump" aria-label="Jump to a tool">
          <a href="#company-type">Company type</a>
          <a href="#dpiit">DPIIT eligibility</a>
          <a href="#runway">Runway</a>
        </nav>
        <CompanyTypeFinder />
        <DpiitChecker applyUrl={DPIIT_LINKS.apply} />
        <RunwayCalculator />
      </div>

      <FaqSection
        id="tools-faq-heading"
        title={<>About the <span className="text-red">tools.</span></>}
        items={[
          { q: "Is my data saved anywhere?", a: "No. Every calculation runs in your browser. We don't store, send or see what you enter." },
          { q: "Can I rely on the result?", a: <>Use it as a starting point. Company structure and tax are worth confirming with a CA or company secretary, and DPIIT decides every recognition application. Our <Link href="/resources/government-support">government support guide</Link> links to the official sources.</> },
          { q: "Can you add a tool for something else?", a: <>Tell us. <Link href="/join">Join the Circle</Link> and suggest it to an organizer; the most-requested tools get built next.</> },
        ]}
      />

      <CtaBand title={<>Questions a tool <span>can&rsquo;t answer?</span></>} body="Ask founders who've already made the call. Join for free." href="/join" label="Join the Circle" />
    </div>
  );
}
