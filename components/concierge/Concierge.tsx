"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Send, Sparkles } from "lucide-react";
import { askAction, type AskResult } from "@/app/ask/actions";
import { HISTORY_TURNS, QUESTION_MAX, type ConciergeAnswer } from "@/lib/concierge/prompt";

const STARTERS = [
  "How do I join Founder Circle?",
  "Which government grants suit an early-stage startup?",
  "What is Circle Connect?",
  "Which investors back pre-seed startups in Bengaluru?",
];

interface Exchange { question: string; result: AskResult }

/** Renders plain text: blank lines split paragraphs, lines starting "- " become a list. */
function AnswerText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-•]\s+/, "")}</li>)}</ul>;
        }
        return <p key={i}>{block}</p>;
      })}
    </>
  );
}

function Reply({ result, onAsk }: { result: AskResult; onAsk: (q: string) => void }) {
  if (result.status === "not_configured") return <p className="cc-note">The assistant is coming soon. Until then, try <Link href="/search" className="inline-link">site search</Link>.</p>;
  if (result.status === "limited") return <p className="form-error" role="alert">That&rsquo;s a lot of questions for one hour. Try again in about {result.retryMinutes} minutes, or use <Link href="/search" className="inline-link">site search</Link>.</p>;
  if (result.status !== "ok") return <p className="form-error" role="alert">{result.message}</p>;
  const a: ConciergeAnswer = result.data;
  return (
    <>
      <div className="ask-answer"><AnswerText text={a.answer} /></div>
      {a.needsPerson && <p className="cc-note">An organizer can help with this. <Link href="/join" className="inline-link">Join the Circle</Link> to get in touch.</p>}
      {a.sources.length > 0 && (
        <div className="ask-sources">
          <h3>From these pages</h3>
          <ul>{a.sources.map((s) => <li key={s.path}><Link href={s.path}>{s.title}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>)}</ul>
        </div>
      )}
      {a.followUps.length > 0 && (
        <div className="ask-chips" aria-label="Follow-up questions">
          {a.followUps.map((f) => <button key={f} type="button" className="ask-chip" onClick={() => onAsk(f)}>{f}</button>)}
        </div>
      )}
    </>
  );
}

export default function Concierge({ configured }: { configured: boolean }) {
  const [question, setQuestion] = useState("");
  const [log, setLog] = useState<Exchange[]>([]);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = useRef(false); // blocks a second click before the pending state re-renders

  if (!configured) {
    return <p className="cc-note ask-off"><Sparkles size={15} aria-hidden="true" /> The assistant is coming soon. Until then, <Link href="/search" className="inline-link">search the site</Link> or browse the <Link href="/resources/funding" className="inline-link">funding directory</Link>.</p>;
  }

  const ask = (q: string) => {
    const text = q.trim();
    if (!text || pending || busy.current) return;
    busy.current = true;
    const history = log
      .filter((e) => e.result.status === "ok")
      .slice(-HISTORY_TURNS)
      .map((e) => ({ question: e.question, answer: e.result.status === "ok" ? e.result.data.answer : "" }));
    setQuestion("");
    start(async () => {
      let result: AskResult;
      try { result = await askAction({ question: text, history }); } catch { result = { status: "error", message: "Something went wrong. Please try again." }; }
      setLog((prev) => [...prev, { question: text, result }]);
      busy.current = false;
      inputRef.current?.focus();
    });
  };

  return (
    <div className="ask-box">
      {log.length === 0 && !pending && (
        <div className="ask-chips" aria-label="Example questions">
          {STARTERS.map((s) => <button key={s} type="button" className="ask-chip" onClick={() => ask(s)}>{s}</button>)}
        </div>
      )}
      <ol className="ask-log" aria-live="polite">
        {log.map((e, i) => (
          <li key={i} className="ask-turn">
            <p className="ask-q">{e.question}</p>
            <Reply result={e.result} onAsk={ask} />
          </li>
        ))}
        {pending && <li className="ask-turn"><p className="ask-thinking"><Loader2 size={15} className="spin" aria-hidden="true" /> Checking the site…</p></li>}
      </ol>
      <form className="ask-form" onSubmit={(e) => { e.preventDefault(); ask(question); }}>
        <label htmlFor="ask-input" className="visually-hidden">Your question</label>
        <textarea
          id="ask-input" ref={inputRef} rows={2} maxLength={QUESTION_MAX} value={question} placeholder="Ask about events, funding, grants, tools…"
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(question); } }}
        />
        <button type="submit" className="button button-red" disabled={pending || question.trim().length < 3}>
          {pending ? <Loader2 size={15} className="spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}Ask
        </button>
      </form>
      <p className="ask-fine">Your question is sent to Anthropic&rsquo;s Claude to write the answer and isn&rsquo;t stored by us. Don&rsquo;t include personal details. Answers can be wrong; check the linked page. <Link href="/privacy" className="inline-link">Privacy</Link></p>
    </div>
  );
}
