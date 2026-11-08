"use client";

import { useState, useTransition, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, MessageSquare, Search, ThumbsUp } from "lucide-react";
import { ToolPanel } from "@/components/FounderTools";
import { useSignedInMember } from "@/components/useSignedInMember";
import { findRedditProblemsAction, type RedditFinding, type ToolActionResult } from "@/app/resources/tools/actions";
import { SEARCH_LIMITS, type ScoredPost } from "@/lib/idea-tools/reddit/pain";
import type { IdeaToolMeta } from "@/lib/idea-tools/registry";
import { AccessNotice } from "./AiTools";
import { num, shortDate } from "./fields";
import { BarList, ResultBlock, ResultCard, ResultError, ResultNotice, ResultPlaceholder } from "./result";

const NOTE = "Results come from Reddit's official API and link back to each thread. Posts are ranked by phrases that signal pain; read the thread before drawing conclusions.";
const LABEL = "Pain points found";

/** Only ever link to reddit.com, and only to a permalink path Reddit gave us. */
function threadUrl(permalink: string): string | undefined {
  return /^\/r\/[A-Za-z0-9_]+\/comments\//.test(permalink) ? `https://www.reddit.com${permalink}` : undefined;
}

function Thread({ post }: { post: ScoredPost }) {
  const href = threadUrl(post.permalink);
  const title = <>{post.title}{href && <ArrowUpRight size={14} aria-hidden="true" />}</>;
  return (
    <li className="thread">
      {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="thread-title">{title}<span className="visually-hidden"> (opens Reddit in a new tab)</span></a> : <strong className="thread-title">{post.title}</strong>}
      <span className="thread-meta">
        <span>r/{post.subreddit}</span>
        <span><ThumbsUp size={12} aria-hidden="true" /> {num.format(post.score)}<span className="visually-hidden"> upvotes</span></span>
        <span><MessageSquare size={12} aria-hidden="true" /> {num.format(post.comments)}<span className="visually-hidden"> comments</span></span>
        <span>{shortDate.format(new Date(post.createdUtc * 1000))}</span>
      </span>
      <ul className="chip-list tone-warn">{post.signals.map((s) => <li key={s}>{s}</li>)}</ul>
    </li>
  );
}

function Findings({ data, remaining }: { data: RedditFinding; remaining: number }) {
  if (data.posts.length === 0) {
    return <ResultNotice label={LABEL} title="No clear pain points" body={`None of the ${data.searched} threads Reddit returned showed strong signs of pain. Try a narrower problem, different words or a specific subreddit.`} tone="warn" note={NOTE} />;
  }
  return (
    <ResultCard label={LABEL} value={data.posts.length} unit={`of ${data.searched} threads`} status={`Most common: ${data.signals[0]?.label ?? "—"} · ${remaining} searches left today`} tone="good" note={NOTE}>
      <ResultBlock title="What people are saying">
        <BarList items={data.signals.map((s) => ({ label: s.label, value: s.count, display: `${s.count} thread${s.count === 1 ? "" : "s"}` }))} />
      </ResultBlock>
      <ResultBlock title="Strongest threads">
        <ol className="thread-list">{data.posts.map((p) => <Thread key={p.id} post={p} />)}</ol>
      </ResultBlock>
    </ResultCard>
  );
}

export function RedditProblemFinder({ meta, ready }: { meta: IdeaToolMeta; ready: boolean }) {
  const pathname = usePathname();
  const me = useSignedInMember(pathname);
  const [query, setQuery] = useState("");
  const [subreddit, setSubreddit] = useState("");
  const [result, setResult] = useState<ToolActionResult<RedditFinding> | null>(null);
  const [pending, startTransition] = useTransition();
  const canRun = ready && me.signedIn && query.trim().length >= SEARCH_LIMITS.query.min && !pending;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!canRun) return;
    startTransition(async () => setResult(await findRedditProblemsAction({ query, subreddit })));
  }

  let panel;
  if (!ready || !me.signedIn) panel = <AccessNotice signedIn={me.signedIn} ready={ready} label={LABEL} service="Reddit search" note={NOTE} />;
  else if (pending) panel = <ResultNotice label={LABEL} title="Searching Reddit" body="Reading recent threads and ranking them. This takes a few seconds." busy note={NOTE} />;
  else if (!result) panel = <ResultPlaceholder label={LABEL} hint="Enter a niche or problem and press Search." tiles={["Threads searched", "Would pay", "Looking for a tool", "Tried alternatives"]} note={NOTE} />;
  else if (result.status === "ok") panel = <Findings data={result.data} remaining={result.remaining} />;
  else if (result.status === "limited") panel = <ResultNotice label={LABEL} title="Daily limit reached" body={`Try again in about ${result.retryMinutes} minutes.`} tone="warn" note={NOTE} />;
  else if (result.status === "invalid" || result.status === "error") panel = <ResultError message={result.message} />;
  else panel = <AccessNotice signedIn={result.status !== "signed_out"} ready={result.status !== "not_configured"} label={LABEL} service="Reddit search" note={NOTE} />;

  return (
    <ToolPanel id="tool" heading="h1" eyebrow="RESEARCH THE MARKET" title={meta.title} intro={meta.intro}>
      <form className="tool-form" onSubmit={submit}>
        <label className="form-field">Niche or problem
          <small>A few words people would actually use, e.g. &ldquo;GST invoicing&rdquo; or &ldquo;restaurant staff scheduling&rdquo;.</small>
          <input type="search" maxLength={SEARCH_LIMITS.query.max} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. GST invoicing" />
        </label>
        <label className="form-field">Subreddit <small>Optional. Leave blank to search all of Reddit.</small>
          <span className="tool-input-prefix"><span aria-hidden="true">r/</span><input type="text" maxLength={SEARCH_LIMITS.subreddit} value={subreddit} onChange={(e) => setSubreddit(e.target.value)} placeholder="smallbusiness" aria-label="Subreddit name" /></span>
        </label>
        <button type="submit" className="button button-red tool-submit" disabled={!canRun} aria-disabled={!canRun}>
          <Search size={16} aria-hidden="true" /> {pending ? "Searching…" : "Search Reddit"}
        </button>
        <p className="tool-hint">Searches posts from the past year. Adult content is excluded.</p>
      </form>
      {panel}
    </ToolPanel>
  );
}
