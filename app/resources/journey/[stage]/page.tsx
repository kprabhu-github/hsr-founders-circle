import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, GraduationCap, Handshake } from "lucide-react";
import { CtaBand } from "@/components/PageSections";
import JourneyMap from "@/components/journey/JourneyMap";
import JourneyChecklist from "@/components/journey/JourneyChecklist";
import JsonLd from "@/components/JsonLd";
import { programs } from "@/lib/content";
import { journeyStageJsonLd } from "@/lib/ai-readable/json-ld";
import { JOURNEY_LAST_REVIEWED, JOURNEY_STAGES, getJourneyStage } from "@/lib/journey/stages";
import { checklistItems, neighbours, stageCards } from "@/lib/journey/views";
import SurrealArt, { type SurrealName } from "@/components/SurrealArt";

type Params = { stage: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return JOURNEY_STAGES.map((s) => ({ stage: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const stage = getJourneyStage((await params).stage);
  if (!stage) return {};
  return { title: `${stage.label} · Founder Journey`, description: `${stage.summary} A practical checklist with tools, templates and people who can help.` };
}

export default async function JourneyStagePage({ params }: { params: Promise<Params> }) {
  const stage = getJourneyStage((await params).stage);
  if (!stage) notFound();
  const number = JOURNEY_STAGES.indexOf(stage) + 1;
  const { prev, next } = neighbours(stage.slug);
  const formats = programs.filter((p) => p.launch && (stage.programs as readonly string[]).includes(p.slug));

  return (
    <div className="page-shell page-shell-full">
      <JsonLd data={journeyStageJsonLd(stage)} />
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources">Resources</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources/journey">Founder journey</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{stage.label}</span>
        </nav>
        <nav aria-label="Journey stages" className="journey-stage-nav">
          <JourneyMap stages={stageCards()} current={stage.slug} isCompact />
        </nav>

        <div className="page-heading journey-stage-heading">
          <span className="eyebrow">STAGE {String(number).padStart(2, "0")} OF {JOURNEY_STAGES.length}</span>
          <h1>{stage.label}</h1>
          <p>{stage.summary}</p>
          <SurrealArt name={`journey-${stage.slug}` as SurrealName} className="heading-art" />
        </div>

        <div className="journey-stage-layout">
          <aside className="journey-stage-side" aria-label="About this stage">
            <div className="journey-here-if glow-surface">
              <h2>You&rsquo;re here if</h2>
              <p>{stage.hereIf}</p>
            </div>
            <div className="journey-questions">
              <h2>Questions to answer</h2>
              <ul>{stage.questions.map((q) => <li key={q}>{q}</li>)}</ul>
            </div>
          </aside>
          <section aria-labelledby="checklist-heading">
            <JourneyChecklist stage={stage.slug} stageLabel={stage.label} items={checklistItems(stage)} />
          </section>
        </div>

        <section className="journey-help" aria-labelledby="journey-help-heading">
          <h2 id="journey-help-heading" className="tool-group-title">Work on it with other founders</h2>
          <div className="resource-card-grid">
            {formats.map((p) => (
              <Link key={p.slug} href={`/programs#${p.slug}`} className="resource-card">
                <span className="tool-card-tag">{p.publicFormat ?? p.format}</span>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <span className="resource-card-foot"><span className="tool-card-cta">See the format</span><ArrowUpRight size={18} aria-hidden="true" className="resource-card-arrow" /></span>
              </Link>
            ))}
            <Link href="/mentorship/get-a-mentor" className="resource-card">
              <GraduationCap size={27} aria-hidden="true" />
              <h3>Get a mentor</h3>
              <p>Ask for someone who has already been through this stage.</p>
              <span className="resource-card-foot"><span className="tool-card-cta">Ask for a mentor</span><ArrowUpRight size={18} aria-hidden="true" className="resource-card-arrow" /></span>
            </Link>
            {stage.slug === "first-customers" && (
              <Link href="/programs/circle-connect" className="resource-card">
                <Handshake size={27} aria-hidden="true" />
                <h3>Circle Connect</h3>
                <p>Guidance and consent-first introductions for your next customer conversation.</p>
                <span className="resource-card-foot"><span className="tool-card-cta">Find out more</span><ArrowUpRight size={18} aria-hidden="true" className="resource-card-arrow" /></span>
              </Link>
            )}
          </div>
        </section>

        <nav className="journey-pager" aria-label="Previous and next stage">
          {prev ? <Link href={`/resources/journey/${prev.slug}`} className="journey-pager-link"><ArrowLeft size={16} aria-hidden="true" /><span><small>Previous stage</small>{prev.label}</span></Link> : <span />}
          {next ? <Link href={`/resources/journey/${next.slug}`} className="journey-pager-link is-next"><span><small>Next stage</small>{next.label}</span><ArrowRight size={16} aria-hidden="true" /></Link> : <Link href="/resources/journey" className="journey-pager-link is-next"><span><small>Back to</small>All stages</span><ArrowRight size={16} aria-hidden="true" /></Link>}
        </nav>
        <p className="journey-review-note">Guide written by the Founder Circle team, {JOURNEY_LAST_REVIEWED}. General guidance, not legal, tax or financial advice.</p>
      </div>

      <CtaBand title={<>Someone has done <span>this step before.</span></>} body="Join the Circle to meet founders a stage ahead of you." href="/join" label="Join the Circle" />
    </div>
  );
}
