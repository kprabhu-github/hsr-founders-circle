// Site search ranking. Pure: no data loading, no network. Every word typed must match
// somewhere; the last word matches as a prefix, so results appear while someone is typing.

export type SearchKind = "page" | "tool" | "funder" | "article" | "event" | "program" | "template" | "scheme" | "circle";

export const KIND_LABEL: Record<SearchKind, string> = {
  page: "Page", tool: "Tool", funder: "Funder", article: "Article", event: "Event",
  program: "Program", template: "Template", scheme: "Government scheme", circle: "Circle",
};

/** Compact labels for the header dropdown, where space is tight. */
export const KIND_SHORT_LABEL: Record<SearchKind, string> = { ...KIND_LABEL, scheme: "Scheme" };

export interface SearchEntry {
  kind: SearchKind;
  title: string;
  href: string;
  description: string;
  keywords: string; // extra words that should match but aren't shown
}

export interface IndexedEntry extends SearchEntry {
  normTitle: string;
  titleWords: string[];
  keywordWords: string[];
  normDescription: string;
}

export interface SearchResult extends SearchEntry {
  score: number;
}

export const MAX_QUERY_LENGTH = 80;

/** Lowercase, strip accents and punctuation, collapse spaces. "Start-up  ₹" -> "start up". */
export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Common ways founders phrase things that the content words differently.
const SYNONYMS: Record<string, string[]> = {
  vc: ["venture"], vcs: ["venture"], investor: ["investors", "funding", "funder"], investors: ["funding", "funder"],
  money: ["funding", "grant"], grant: ["grants", "scheme"], govt: ["government"], gov: ["government"],
  meetup: ["event", "events"], meetups: ["events"], mentor: ["mentorship", "mentors"], pitch: ["deck", "pitching"],
  startup: ["founder", "startups"], cofounder: ["co", "founder"], esop: ["option", "pool"], safe: ["isafe", "convertible"],
  customers: ["customer"], sales: ["customer", "customers"], login: ["log", "sign"], signup: ["join"],
};

export function indexEntries(entries: readonly SearchEntry[]): IndexedEntry[] {
  return entries.map((e) => {
    const normTitle = normalize(e.title);
    return {
      ...e,
      normTitle,
      titleWords: normTitle.split(" ").filter(Boolean),
      keywordWords: normalize(`${e.keywords} ${KIND_LABEL[e.kind]}`).split(" ").filter(Boolean),
      normDescription: normalize(e.description),
    };
  });
}

const KIND_BOOST: Record<SearchKind, number> = {
  page: 6, tool: 5, program: 4, circle: 3, scheme: 2, article: 2, template: 2, event: 1, funder: 0,
};

/** Score one query token against an entry, or 0 when it doesn't match at all. */
function tokenScore(e: IndexedEntry, token: string, isLast: boolean): number {
  const variants = [token, ...(SYNONYMS[token] ?? [])];
  let best = 0;
  for (const t of variants) {
    const synonymPenalty = t === token ? 1 : 0.7;
    const prefixOk = (w: string) => (isLast ? w.startsWith(t) : w === t || w.startsWith(t) && t.length >= 4);
    let s = 0;
    if (e.titleWords.some((w) => w === t)) s = 40;
    else if (e.titleWords.some(prefixOk)) s = 30;
    else if (t.length >= 3 && e.normTitle.includes(t)) s = 18;
    else if (e.keywordWords.some((w) => w === t)) s = 14;
    else if (e.keywordWords.some(prefixOk)) s = 10;
    else if (t.length >= 3 && e.normDescription.includes(t)) s = 6;
    best = Math.max(best, s * synonymPenalty);
  }
  return best;
}

export function search(index: readonly IndexedEntry[], rawQuery: string, limit = 8): SearchResult[] {
  const q = normalize(rawQuery.slice(0, MAX_QUERY_LENGTH));
  if (!q) return [];
  const tokens = q.split(" ").slice(0, 8);
  const results: SearchResult[] = [];
  for (const e of index) {
    let score = 0;
    let matchedAll = true;
    for (let i = 0; i < tokens.length; i++) {
      const s = tokenScore(e, tokens[i], i === tokens.length - 1);
      if (s === 0) { matchedAll = false; break; }
      score += s;
    }
    if (!matchedAll) continue;
    if (e.normTitle === q) score += 60;
    else if (e.normTitle.startsWith(q)) score += 35;
    score += KIND_BOOST[e.kind];
    results.push({ kind: e.kind, title: e.title, href: e.href, description: e.description, keywords: e.keywords, score });
  }
  return results.sort((a, b) => b.score - a.score || a.title.length - b.title.length).slice(0, limit);
}
