"use client";

import Link from "next/link";
import { ArrowRight, Printer } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import type { BusinessPlan, InvestorUpdate, PitchCoach, PitchDeck, RaiseAiOutput, TermExplainer } from "@/lib/idea-tools/raise-ai/schemas";
import { deckToText, planToText, updateToText } from "@/lib/idea-tools/raise-ai/text";
import { Callout, MarkList, NumberedSteps, ResultBlock, ResultCard, StatGrid, type Tone } from "./result";

// AI text is rendered as plain React text (escaped). Never pass it to dangerouslySetInnerHTML.

const remainingText = (n: number) => (n === 1 ? "1 AI run left today" : `${n} AI runs left today`);

function HotSeatLink() {
  return <Link className="tool-next-link" href="/programs#founder-hot-seat">Pressure-test it with founders at a Hot Seat<ArrowRight size={15} aria-hidden="true" /></Link>;
}

function PlanResult({ data, remaining, note, companyName }: { data: BusinessPlan; remaining: number; note: string; companyName: string }) {
  return (
    <ResultCard label="Business plan" value={`${data.sections.length} sections`} textValue status={remainingText(remaining)} tone={data.numbersToCheck.length ? "warn" : "good"} note={note}>
      <div className="tool-actions"><CopyButton text={planToText(data, companyName)} label="Copy the plan" /></div>
      {data.numbersToCheck.length > 0 && <ResultBlock title="Numbers to check"><MarkList items={data.numbersToCheck.map((x) => ({ key: x, mark: "warn" as const, text: x }))} /></ResultBlock>}
      {data.sections.map((s) => (
        <ResultBlock key={s.key} title={s.title}>
          {s.paragraphs.map((p) => <p key={p} className="ai-paragraph">{p}</p>)}
        </ResultBlock>
      ))}
      {data.gaps.length > 0 && <ResultBlock title="Questions the plan doesn't answer yet"><NumberedSteps steps={data.gaps} /></ResultBlock>}
    </ResultCard>
  );
}

const AREA_LABEL: Record<PitchCoach["questions"][number]["area"], string> = {
  problem: "Problem", market: "Market", product: "Product", traction: "Traction", business_model: "Business model",
  competition: "Competition", team: "Team", financials: "Financials", the_round: "The round",
};

function CoachResult({ data, remaining, note }: { data: PitchCoach; remaining: number; note: string }) {
  return (
    <ResultCard label="Questions to prepare" value={data.questions.length} unit="questions" status={remainingText(remaining)} tone="neutral" note={note}>
      <p>{data.summary}</p>
      {data.weakestAreas.length > 0 && <ResultBlock title="Weakest parts of your story"><MarkList items={data.weakestAreas.map((x) => ({ key: x, mark: "warn" as const, text: x }))} /></ResultBlock>}
      <ol className="coach-list">
        {data.questions.map((q) => (
          <li key={q.question}>
            <details>
              <summary><span className="coach-area">{AREA_LABEL[q.area]}</span>{q.question}</summary>
              <p><strong>Why they ask: </strong>{q.whyTheyAsk}</p>
              <MarkList items={q.strongAnswer.map((x) => ({ key: x, mark: "good" as const, text: x }))} />
              <p className="coach-avoid"><strong>Avoid: </strong>{q.avoid}</p>
            </details>
          </li>
        ))}
      </ol>
      <HotSeatLink />
    </ResultCard>
  );
}

function UpdateResult({ data, remaining, note }: { data: InvestorUpdate; remaining: number; note: string }) {
  return (
    <ResultCard label="Investor update" value="Draft ready" textValue status={remainingText(remaining)} tone="good" note={`${note} Send it yourself, only to investors who've agreed to receive updates.`}>
      <div className="tool-actions"><CopyButton text={updateToText(data)} label="Copy the email" /></div>
      <article className="update-preview">
        <p className="update-subject"><span>Subject</span>{data.subject}</p>
        <p><strong>TL;DR: </strong>{data.tldr}</p>
        {data.sections.map((s) => (
          <section key={s.heading}>
            <h3>{s.heading}</h3>
            <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          </section>
        ))}
        {data.asks.length > 0 && <section><h3>How you can help</h3><ul>{data.asks.map((a) => <li key={a}>{a}</li>)}</ul></section>}
        <p>{data.closing}</p>
      </article>
    </ResultCard>
  );
}

function DeckResult({ data, remaining, note, companyName }: { data: PitchDeck; remaining: number; note: string; companyName: string }) {
  return (
    <ResultCard label="Pitch deck" value={data.slides.length} unit="slides" status={remainingText(remaining)} tone={data.missing.length ? "warn" : "good"} note={`${note} Replace every [add: …] before you share it.`}>
      <div className="tool-actions">
        <button type="button" className="button button-red" onClick={() => window.print()}><Printer size={15} aria-hidden="true" />Print or save as PDF</button>
        <CopyButton text={deckToText(data)} label="Copy slide text" />
      </div>
      {data.missing.length > 0 && <ResultBlock title="Add before you pitch"><MarkList items={data.missing.map((x) => ({ key: x, mark: "warn" as const, text: x }))} /></ResultBlock>}
      <div className="pitch-deck" aria-label={`${companyName} pitch deck`}>
        {data.slides.map((s, i) => (
          <div key={s.key} className="deck-item">
            <section className={`deck-slide deck-${s.key}`} aria-label={`Slide ${i + 1}: ${s.title}`}>
              <span className="deck-slide-meta">{String(i + 1).padStart(2, "0")} · {s.title}</span>
              <h3>{s.headline}</h3>
              {s.bullets.length > 0 && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
              <span className="deck-brand">{companyName}</span>
            </section>
            <p className="deck-note"><strong>Say: </strong>{s.speakerNote}</p>
          </div>
        ))}
      </div>
      <HotSeatLink />
    </ResultCard>
  );
}

const INSTRUMENT_LABEL: Record<TermExplainer["instrument"], string> = {
  priced_equity: "Priced equity round", safe: "SAFE", isafe: "iSAFE", convertible_note: "Convertible note", ccd: "Compulsorily convertible debentures (CCD)", ccps: "Compulsorily convertible preference shares (CCPS)", unclear: "Instrument unclear",
};
const RATING: Record<TermExplainer["clauses"][number]["rating"], { label: string; tone: Tone }> = {
  standard: { label: "Standard", tone: "good" }, watch: { label: "Worth understanding", tone: "warn" }, negotiate: { label: "Worth negotiating", tone: "bad" },
};

function TermsResult({ data, remaining, note }: { data: TermExplainer; remaining: number; note: string }) {
  const toNegotiate = data.clauses.filter((c) => c.rating === "negotiate").length;
  return (
    <ResultCard label="What you're being offered" value={INSTRUMENT_LABEL[data.instrument]} textValue status={`${toNegotiate} clause${toNegotiate === 1 ? "" : "s"} worth negotiating · ${remainingText(remaining)}`} tone={toNegotiate ? "warn" : "good"} note={`${note} Not legal advice: have a startup lawyer read anything before you sign.`}>
      <p>{data.summary}</p>
      {data.keyNumbers.length > 0 && <StatGrid items={data.keyNumbers.map((k) => ({ label: k.label, value: k.value }))} />}
      <ResultBlock title="Clause by clause">
        <ul className="clause-list">
          {data.clauses.map((c) => (
            <li key={c.name} className={`tone-${RATING[c.rating].tone}`}>
              <span className="clause-head"><strong>{c.name}</strong><span className="clause-rating">{RATING[c.rating].label}</span></span>
              <span>{c.plainEnglish}</span>
              <small>{c.why}</small>
            </li>
          ))}
        </ul>
      </ResultBlock>
      {data.askYourLawyer.length > 0 && <ResultBlock title="Ask your lawyer"><NumberedSteps steps={data.askYourLawyer} /></ResultBlock>}
      {data.notFound.length > 0 && <ResultBlock title="Missing or unclear"><Callout>{data.notFound.join(" · ")}</Callout></ResultBlock>}
    </ResultCard>
  );
}

export function RaiseAiResult({ output, remaining, note, companyName }: { output: RaiseAiOutput; remaining: number; note: string; companyName: string }) {
  switch (output.kind) {
    case "business-plan": return <PlanResult data={output.data} remaining={remaining} note={note} companyName={companyName} />;
    case "pitch-coach": return <CoachResult data={output.data} remaining={remaining} note={note} />;
    case "investor-update": return <UpdateResult data={output.data} remaining={remaining} note={note} />;
    case "pitch-deck": return <DeckResult data={output.data} remaining={remaining} note={note} companyName={companyName} />;
    case "term-explainer": return <TermsResult data={output.data} remaining={remaining} note={note} />;
  }
}
