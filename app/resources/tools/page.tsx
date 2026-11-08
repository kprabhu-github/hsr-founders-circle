import type { Metadata } from "next";
import Link from "next/link";
import { ResourceHero } from "@/components/ResourcePage";
import { CompanyTypeFinder, DpiitChecker, RunwayCalculator } from "@/components/FounderTools";
import { CtaBand, FaqSection } from "@/components/PageSections";
import { DPIIT_LINKS } from "@/lib/government-support";

export const metadata: Metadata = {
  title: "Founder Tools",
  description: "Free tools for Indian founders: find the right company type, check Startup India (DPIIT) eligibility and calculate your runway. Nothing you enter leaves your browser.",
};

export default function ToolsPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        current="/resources/tools"
        eyebrow="FOUNDER TOOLS"
        title={<>Quick answers <span>to early questions.</span></>}
        intro="Three small tools for decisions every founder faces early on. They're free, need no sign-in, and keep everything you type in your own browser."
      />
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
