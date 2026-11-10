import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Search } from "lucide-react";
import { getSearchIndexWithEvents } from "@/lib/search/with-events";
import { KIND_LABEL, MAX_QUERY_LENGTH, search, type SearchKind } from "@/lib/search/rank";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

const ORDER: SearchKind[] = ["page", "tool", "program", "circle", "event", "article", "template", "scheme", "funder"];
const MAX_RESULTS = 60;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, MAX_QUERY_LENGTH).trim();
  const results = q ? search(await getSearchIndexWithEvents(), q, MAX_RESULTS) : [];
  const groups = ORDER.map((kind) => ({ kind, items: results.filter((r) => r.kind === kind) })).filter((g) => g.items.length);

  return (
    <div className="page-shell search-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">Search</span></nav>
        <h1>{q ? <>Results for <span>&ldquo;{q}&rdquo;</span></> : "Search the site"}</h1>
        <form role="search" action="/search" className="search-page-form">
          <Search size={18} aria-hidden="true" />
          <input type="search" name="q" defaultValue={q} aria-label="Search the site" placeholder="Events, funders, tools, articles…" maxLength={MAX_QUERY_LENGTH} />
          <button type="submit" className="button button-red">Search</button>
        </form>
        <p className="search-page-ask">Prefer to ask in a sentence? <Link href="/ask" className="inline-link">Ask Founder Circle</Link></p>
        {q && (
          <p className="search-page-count">
            {results.length === 0
              ? "No matches. Try a shorter or different word, such as “grant”, “seed” or “events”."
              : `${results.length}${results.length === MAX_RESULTS ? "+" : ""} result${results.length === 1 ? "" : "s"}`}
          </p>
        )}
        {groups.map((g) => (
          <section key={g.kind} className="search-group" aria-labelledby={`sg-${g.kind}`}>
            <h2 id={`sg-${g.kind}`}>{KIND_LABEL[g.kind]}{g.items.length > 1 ? "s" : ""} <small>{g.items.length}</small></h2>
            <ul>
              {g.items.map((r) => (
                <li key={`${r.href}-${r.title}`}>
                  <Link href={r.href}><strong>{r.title}</strong>{r.description && <span>{r.description}</span>}<ArrowUpRight size={15} aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
