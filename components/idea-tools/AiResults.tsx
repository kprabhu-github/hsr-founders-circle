"use client";

import type { AiToolOutput, Audience, Competition, IdeaValidation } from "@/lib/idea-tools/ai/schemas";
import { Callout, MarkList, NumberedSteps, ResultBlock, ResultCard, ScoreRing, StatGrid, type Tone } from "./result";

// AI text is rendered as plain React text (escaped). Never pass it to dangerouslySetInnerHTML.

const scoreTone = (n: number): Tone => (n >= 7 ? "good" : n >= 5 ? "warn" : "bad");
const remainingText = (n: number) => (n === 1 ? "1 analysis left today" : `${n} analyses left today`);

function ChipList({ items, tone }: { items: string[]; tone?: "good" | "warn" }) {
  return <ul className={`chip-list${tone ? ` tone-${tone}` : ""}`}>{items.map((x) => <li key={x}>{x}</li>)}</ul>;
}

const VERDICT: Record<IdeaValidation["verdict"], { title: string; tone: Tone }> = {
  pursue: { title: "Worth testing now", tone: "good" },
  refine: { title: "Promising, refine first", tone: "warn" },
  rethink: { title: "Rethink the idea", tone: "bad" },
};

function IdeaValidationResult({ data, remaining, note }: { data: IdeaValidation; remaining: number; note: string }) {
  const s = data.scores;
  const rows: [string, IdeaValidation["scores"]["demand"]][] = [["Demand", s.demand], ["Room to compete", s.competition], ["Ease to build", s.buildEase], ["Revenue potential", s.revenue]];
  const avg = rows.reduce((t, [, v]) => t + v.score, 0) / rows.length;
  const v = VERDICT[data.verdict];
  return (
    <ResultCard label="Verdict" value={v.title} textValue status={`Average ${avg.toFixed(1)}/10 · ${remainingText(remaining)}`} tone={v.tone} visual={<ScoreRing value={avg} max={10} />} note={note}>
      <p>{data.summary}</p>
      <StatGrid items={rows.map(([label, x]) => ({ label, value: `${x.score}/10`, hint: x.reason, tone: scoreTone(x.score) }))} />
      {data.strengths.length > 0 && <ResultBlock title="Strengths"><MarkList items={data.strengths.map((x) => ({ key: x, mark: "good" as const, text: x }))} /></ResultBlock>}
      {data.risks.length > 0 && <ResultBlock title="Risks"><MarkList items={data.risks.map((x) => ({ key: x, mark: "warn" as const, text: x }))} /></ResultBlock>}
      {data.assumptionsToTest.length > 0 && <ResultBlock title="Test these first"><NumberedSteps steps={data.assumptionsToTest} /></ResultBlock>}
      <ResultBlock title="Two-week experiment"><Callout tone="good">{data.firstExperiment}</Callout></ResultBlock>
    </ResultCard>
  );
}

const KIND_LABEL: Record<Competition["competitors"][number]["kind"], string> = { direct: "Direct", indirect: "Indirect", workaround: "Workaround" };

function CompetitionResult({ data, remaining, note }: { data: Competition; remaining: number; note: string }) {
  const count = (k: string) => data.competitors.filter((c) => c.kind === k).length;
  return (
    <ResultCard label="Competitive landscape" value={data.competitors.length} unit="alternatives found" status={`Verify before relying on it · ${remainingText(remaining)}`} tone="warn" note={note}>
      <p>{data.summary}</p>
      <StatGrid items={[{ label: "Direct rivals", value: count("direct") }, { label: "Indirect and workarounds", value: count("indirect") + count("workaround") }]} />
      {data.competitors.length > 0 && (
        <ResultBlock title="Who you're up against">
          <ul className="competitor-list">
            {data.competitors.map((c) => (
              <li key={c.name}>
                <div className="competitor-head"><strong>{c.name}</strong><span className={`competitor-kind kind-${c.kind}`}>{KIND_LABEL[c.kind]}</span>{c.confidence !== "high" && <span className="competitor-confidence">{c.confidence} confidence</span>}</div>
                <p>{c.whatTheyDo}</p>
                <p className="competitor-weakness"><span>Falls short:</span> {c.weakness}</p>
              </li>
            ))}
          </ul>
        </ResultBlock>
      )}
      {data.gaps.length > 0 && <ResultBlock title="Gaps nobody fills"><MarkList items={data.gaps.map((x) => ({ key: x, mark: "good" as const, text: x }))} /></ResultBlock>}
      <ResultBlock title="Suggested positioning"><Callout tone="good">{data.positioning}</Callout></ResultBlock>
      {data.toVerify.length > 0 && <ResultBlock title="Check these yourself"><NumberedSteps steps={data.toVerify} /></ResultBlock>}
    </ResultCard>
  );
}

function AudienceResult({ data, remaining, note }: { data: Audience; remaining: number; note: string }) {
  const p = data.profile;
  return (
    <ResultCard label="Start with" value={data.segment.name} textValue status={`First customer segment · ${remainingText(remaining)}`} tone="good" note={note}>
      <p>{data.segment.description}</p>
      <ResultBlock title="Who they are"><p className="result-text">{p.whoTheyAre}</p></ResultBlock>
      {p.triggers.length > 0 && <ResultBlock title="When they need you"><MarkList items={p.triggers.map((x) => ({ key: x, mark: "good" as const, text: x }))} /></ResultBlock>}
      {p.pains.length > 0 && <ResultBlock title="What hurts"><MarkList items={p.pains.map((x) => ({ key: x, mark: "warn" as const, text: x }))} /></ResultBlock>}
      {p.currentAlternatives.length > 0 && <ResultBlock title="What they use today"><ChipList items={p.currentAlternatives} /></ResultBlock>}
      {p.buyingCriteria.length > 0 && <ResultBlock title="How they decide"><ChipList items={p.buyingCriteria} tone="good" /></ResultBlock>}
      {data.whereToFind.length > 0 && <ResultBlock title="Where to find them"><NumberedSteps steps={data.whereToFind} /></ResultBlock>}
      {data.interviewQuestions.length > 0 && <ResultBlock title="Ask them"><NumberedSteps steps={data.interviewQuestions} /></ResultBlock>}
      {data.avoidForNow.length > 0 && <ResultBlock title="Leave for later"><ChipList items={data.avoidForNow} tone="warn" /></ResultBlock>}
    </ResultCard>
  );
}

export function AiResult({ output, remaining, note }: { output: AiToolOutput; remaining: number; note: string }) {
  switch (output.kind) {
    case "idea-validator": return <IdeaValidationResult data={output.data} remaining={remaining} note={note} />;
    case "competition-analyzer": return <CompetitionResult data={output.data} remaining={remaining} note={note} />;
    case "audience-finder": return <AudienceResult data={output.data} remaining={remaining} note={note} />;
  }
}
