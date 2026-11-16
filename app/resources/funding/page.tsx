import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ResourceHero } from "@/components/ResourcePage";
import FundingDirectory from "@/components/funding/FundingDirectory";
import { CtaBand, FaqSection } from "@/components/PageSections";
import { DIRECTORY_LAST_CHECKED, FUNDERS } from "@/lib/funding/directory";
import { formatDeadline } from "@/components/funding/FunderCard";

export const metadata: Metadata = {
  title: "Funding Directory",
  description: "Free directory of investors, angel networks, accelerators, incubators and government schemes for Indian founders, with deadlines. Every entry is checked against the funder's own site.",
};

// Re-render daily so "closing soon" and "closed" stay accurate without a redeploy.
export const revalidate = 86_400;

function todayInIndia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export default function FundingPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="funding"
        current="/resources/funding"
        eyebrow="FUNDING DIRECTORY"
        title={<>Find the right <span>money to ask for.</span></>}
        intro="VCs, angel networks, accelerators, incubators and government schemes that back Indian founders, with what each funds and when applications close. Free, and checked against each funder's own site."
      />
      <div className="container">
        <p className="funding-source-note">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>Every entry comes from the funder&rsquo;s own website and shows only what they publish. Last checked {formatDeadline(DIRECTORY_LAST_CHECKED)}. Always confirm details on their site before applying. We&rsquo;re independent and not affiliated with any funder listed.</span>
        </p>
        <FundingDirectory funders={FUNDERS} todayIso={todayInIndia()} />
      </div>

      <FaqSection
        id="funding-faq-heading"
        title={<>About the <span className="text-red">directory.</span></>}
        items={[
          { q: "How do you choose who's listed?", a: "We list funders that back Indian founders and publish a way to apply or pitch. Listing isn't an endorsement, and nobody pays to be included." },
          { q: "Why does it say “Not published”?", a: "We only show what a funder states on their own site. If they don't publish a cheque size or stage, we don't guess." },
          { q: "Something's wrong or missing.", a: <>Tell an organizer and we&rsquo;ll check it against the funder&rsquo;s site. <Link href="/join">Join the Circle</Link> to reach the team.</> },
          { q: "Should I apply cold?", a: <>Often a warm introduction works better. Our <Link href="/resources/investors">investor readiness</Link> support helps you prepare and, where there&rsquo;s real fit, ask for an introduction.</> },
        ]}
      />
      <CtaBand title={<>Get ready <span>before you apply.</span></>} body="Sharpen your pitch with founders who've raised, then apply with confidence." href="/resources/investors" label="Investor readiness" />
    </div>
  );
}
