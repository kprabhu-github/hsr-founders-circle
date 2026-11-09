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

/** True when a and b are within `max` edits (insert, delete, substitute, swap). Bounded, so cheap. */
export function withinEdits(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return false;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** Allowed typos: none for short words, one from 4 letters, two from 8. */
const typoBudget = (len: number) => (len >= 8 ? 2 : len >= 4 ? 1 : 0);

/** Typo-tolerant match: whole word, or (for the word still being typed) the start of a word. */
function fuzzyHit(words: string[], t: string, prefix: boolean): boolean {
  const max = typoBudget(t.length);
  if (!max) return false;
  return words.some((w) => withinEdits(t, w, max)
    // Still typing: compare with the start of the word, allowing for one letter missed so far.
    || (prefix && w.length > t.length && (withinEdits(t, w.slice(0, t.length), max) || withinEdits(t, w.slice(0, t.length + 1), max))));
}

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
    else if (t === token && fuzzyHit(e.titleWords, t, isLast)) s = 12; // typo in a title word
    else if (t === token && fuzzyHit(e.keywordWords, t, false)) s = 5; // keywords: whole words only, to keep noise down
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
