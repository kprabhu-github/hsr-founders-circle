import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import IdeaToolView from "@/components/idea-tools/IdeaToolView";
import { CtaBand } from "@/components/PageSections";
import { IDEA_TOOLS, getIdeaTool } from "@/lib/idea-tools/registry";
import { isAiConfigured } from "@/lib/idea-tools/ai/claude.server";
import { isRedditConfigured } from "@/lib/idea-tools/reddit/reddit.server";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return IDEA_TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const tool = getIdeaTool((await params).slug);
  if (!tool) return {};
  const access = tool.needs ? "Free for Circle members." : "Free, no sign-in, and nothing you enter leaves your browser.";
  return { title: tool.title, description: `${tool.short} ${access}` };
}

export default async function IdeaToolPage({ params }: { params: Promise<Params> }) {
  const tool = getIdeaTool((await params).slug);
  if (!tool) notFound();
  // Render per visit so adding or removing an API key on the server shows up without a rebuild.
  await connection();
  const related = IDEA_TOOLS.filter((t) => t.slug !== tool.slug).slice(0, 7);

  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources">Resources</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources/tools">Founder tools</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{tool.title}</span>
        </nav>
      </div>
      <div className="container tool-stack tool-page">
        <IdeaToolView meta={tool} aiReady={isAiConfigured()} redditReady={isRedditConfigured()} />
        <nav className="tool-related" aria-labelledby="related-tools-heading">
          <h2 id="related-tools-heading">More founder tools</h2>
          <ul>
            {related.map((t) => (
              <li key={t.slug}><Link href={`/resources/tools/${t.slug}`}>{t.title}<ArrowUpRight size={15} aria-hidden="true" /></Link></li>
            ))}
            <li><Link href="/resources/tools">All tools<ArrowUpRight size={15} aria-hidden="true" /></Link></li>
          </ul>
        </nav>
      </div>
      <CtaBand title={<>Want a second <span>opinion?</span></>} body="Bring your numbers to a Circle gathering and pressure-test them with founders who've been there." href="/join" label="Join the Circle" />
    </div>
  );
}
