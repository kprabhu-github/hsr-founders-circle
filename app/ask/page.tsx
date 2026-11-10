import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Concierge from "@/components/concierge/Concierge";
import { isAiConfigured } from "@/lib/idea-tools/ai/claude.server";
import { isAssistantEnabled } from "@/lib/concierge/prompt";

export const metadata: Metadata = {
  title: "Ask Founder Circle",
  description: "Ask a question about Founder Circle's events, programs, funding directory, tools and guides. Answers come only from this site, with links to the pages used.",
};

export const dynamic = "force-dynamic";

export default function AskPage() {
  return (
    <div className="page-shell ask-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">Ask</span></nav>
        <span className="eyebrow"><span className="short-red-line" />SITE ASSISTANT</span>
        <h1 className="display-title">Ask <em>Founder Circle.</em></h1>
        <p className="ask-lede">
          Questions about events, programs, funders, grants, tools or templates. Answers come only from pages on this site, with
          links so you can check. It can&rsquo;t see member profiles or your account.
        </p>
        <Concierge configured={isAiConfigured() && isAssistantEnabled()} />
      </div>
    </div>
  );
}
