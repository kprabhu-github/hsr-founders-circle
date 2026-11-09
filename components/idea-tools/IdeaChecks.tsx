"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Choice, ToolPanel } from "@/components/FounderTools";
import { BAND_COPY, DIMENSIONS, scoreIdea, type Dimension, type Ratings } from "@/lib/idea-tools/idea-score";
import { AREA_LABELS, RISK_QUESTIONS, assessRisk, type Answer, type RiskLevel } from "@/lib/idea-tools/risk";
import { FIT_QUESTIONS, FIT_STAGE_COPY, scoreProblemFit, type FitQuestionKey } from "@/lib/idea-tools/problem-fit";
import { PRIVACY_NOTE } from "./fields";
import { BarList, NumberedSteps, ResultBlock, ResultCard, ScoreRing, type Tone } from "./result";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";

const BAND_TONE: Record<keyof typeof BAND_COPY, Tone> = { strong: "good", promising: "good", needs_work: "warn", rethink: "bad" };
const ratingTone = (n: number): Tone => (n >= 4 ? "good" : n === 3 ? "warn" : "bad");

// ------------------------------------------------------------- idea scorecard

export function IdeaScoreTool({ meta }: { meta: IdeaToolMeta }) {
  const keys = Object.keys(DIMENSIONS) as Dimension[];
  const [ratings, setRatings] = useState<Ratings>(() => Object.fromEntries(keys.map((k) => [k, 3])) as Ratings);
  const r = scoreIdea(ratings);

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="TEST THE IDEA" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        {keys.map((k) => {
          const d = DIMENSIONS[k];
          return (
            <label key={k} className="form-field tool-range">
              <span>{d.question} <output>{ratings[k]}/5</output></span>
              <input type="range" min="1" max="5" step="1" value={ratings[k]} onChange={(e) => setRatings((x) => ({ ...x, [k]: Number(e.target.value) }))} aria-valuetext={`${ratings[k]} of 5`} />
              <span className="tool-range-anchors" aria-hidden="true"><small>{d.low}</small><small>{d.high}</small></span>
            </label>
          );
        })}
      </div>
      <ResultCard label="Idea score" value={r.score} unit="/ 100" status={BAND_COPY[r.band].title} tone={BAND_TONE[r.band]} visual={<ScoreRing value={r.score} />} note={`A score is only as honest as the ratings. Ask a co-founder or a customer to rate it too. ${PRIVACY_NOTE}`}>
        <p>{BAND_COPY[r.band].body}</p>
        <ResultBlock title="Your ratings">
          <BarList max={5} items={keys.map((k) => ({ label: DIMENSIONS[k].label, value: ratings[k], display: `${ratings[k]}/5`, tone: ratingTone(ratings[k]) }))} />
        </ResultBlock>
        {r.strengths.length > 0 && (
          <ResultBlock title="Strongest">
            <ul className="chip-list tone-good">{r.strengths.map((k) => <li key={k}><Check size={13} aria-hidden="true" />{DIMENSIONS[k].label}</li>)}</ul>
          </ResultBlock>
        )}
        {r.weakest.length > 0 && (
          <ResultBlock title="Work on first">
            <NumberedSteps steps={r.weakest.map((k) => `${DIMENSIONS[k].label}: ${DIMENSIONS[k].question}`)} />
          </ResultBlock>
        )}
      </ResultCard>
    </ToolPanel>
  );
}

// ------------------------------------------------------------- risk check

const ANSWER_OPTIONS = [{ key: "no", label: "No" }, { key: "unsure", label: "Not sure" }, { key: "yes", label: "Yes" }] as const;
const LEVEL_COPY: Record<RiskLevel, { label: string; tone: Tone }> = {
  low: { label: "Low", tone: "good" }, medium: { label: "Medium", tone: "warn" }, high: { label: "High", tone: "bad" },
};

export function RiskCheckTool({ meta }: { meta: IdeaToolMeta }) {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const answered = Object.keys(answers).length;
  const r = assessRisk(answers);

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="TEST THE IDEA" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        {(Object.keys(AREA_LABELS) as (keyof typeof AREA_LABELS)[]).map((area) => (
          <div key={area} className="tool-question-group is-accented">
            <h3>{AREA_LABELS[area]}</h3>
            {RISK_QUESTIONS.filter((q) => q.area === area).map((q) => (
              <Choice key={q.id} name={`risk-${q.id}`} legend={q.statement} value={answers[q.id] ?? ("" as Answer)} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} options={ANSWER_OPTIONS} />
            ))}
          </div>
        ))}
      </div>
      <ResultCard label="Overall risk" value={LEVEL_COPY[r.overall].label} status={`${answered} of ${RISK_QUESTIONS.length} answered`} tone={LEVEL_COPY[r.overall].tone} note={`Unanswered statements count as "not sure". ${PRIVACY_NOTE}`}>
        <ResultBlock title="By area">
          <BarList max={6} items={r.areas.map((a) => ({ label: AREA_LABELS[a.area], value: a.points, display: LEVEL_COPY[a.level].label, tone: LEVEL_COPY[a.level].tone }))} />
        </ResultBlock>
        {r.topActions.length > 0 && (
          <ResultBlock title="Do these first">
            <NumberedSteps steps={r.topActions} />
          </ResultBlock>
        )}
      </ResultCard>
    </ToolPanel>
  );
}

// ------------------------------------------------------------- problem-solution fit

export function ProblemFitTool({ meta }: { meta: IdeaToolMeta }) {
  const [answers, setAnswers] = useState<Partial<Record<FitQuestionKey, string>>>({});
  const r = scoreProblemFit(answers);
  const stageTone: Tone = r.stage === "strong" || r.stage === "early" ? "good" : r.stage === "problem_only" ? "warn" : "bad";

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="TEST THE IDEA" title={meta.title} intro={meta.intro}>
      <div className="tool-form">
        {(["problem", "solution"] as const).map((half) => (
          <div key={half} className="tool-question-group">
            <h3>{half === "problem" ? "The problem" : "Your solution"}</h3>
            {FIT_QUESTIONS.filter((q) => q.half === half).map((q) => (
              <Choice key={q.key} name={`fit-${q.key}`} legend={q.question} value={answers[q.key] ?? ""} onChange={(v) => setAnswers((a) => ({ ...a, [q.key]: v }))} options={q.options} />
            ))}
          </div>
        ))}
      </div>
      <ResultCard label="Evidence score" value={r.total} unit="/ 100" status={FIT_STAGE_COPY[r.stage].title} tone={stageTone} visual={<ScoreRing value={r.total} />} note={`Unanswered questions score zero. ${PRIVACY_NOTE}`}>
        <p>{FIT_STAGE_COPY[r.stage].body}</p>
        <ResultBlock title="Evidence so far">
          <BarList max={50} items={[
            { label: "The problem", value: r.problemScore, display: `${r.problemScore}/50`, tone: r.problemScore >= 25 ? "good" : "bad" },
            { label: "Your solution", value: r.solutionScore, display: `${r.solutionScore}/50`, tone: r.solutionScore >= 25 ? "good" : r.problemScore >= 25 ? "warn" : "neutral" },
          ]} />
        </ResultBlock>
        {r.nextSteps.length > 0 && (
          <ResultBlock title="What to prove next">
            <NumberedSteps steps={r.nextSteps} />
          </ResultBlock>
        )}
      </ResultCard>
    </ToolPanel>
  );
}
