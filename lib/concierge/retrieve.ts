// BM25 retrieval over the public corpus. Pure. Unlike site search (every word must match),
// this ranks sections by how many of the question's meaningful words they share, so a
// natural question such as "how do I apply for a government grant?" still finds sources.
import { normalize } from "../search/rank.ts";
import type { Chunk } from "./corpus.ts";

const STOPWORDS = new Set(
  ("a an and are as at be but by can could do does for from had has have how i if in into is it its me my of on or our should so " +
    "than that the their them then there these they this to us was we were what when where which who why will with would you your " +
    "about any some get got there's whats im ive tell know need want please much many also just like").split(" "),
);

/** Lowercase words with stopwords removed and a light plural strip ("grants" -> "grant"). */
export function terms(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));
}

interface Indexed { chunk: Chunk; tf: Map<string, number>; length: number }

export interface RetrievalIndex { docs: Indexed[]; df: Map<string, number>; avgLength: number }

export function buildIndex(chunks: readonly Chunk[]): RetrievalIndex {
  const df = new Map<string, number>();
  const docs = chunks.map((chunk) => {
    // The title counts twice: a section named "Grants" is about grants.
    const words = [...terms(chunk.title), ...terms(chunk.title), ...terms(chunk.text)];
    const tf = new Map<string, number>();
    for (const w of words) tf.set(w, (tf.get(w) ?? 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
    return { chunk, tf, length: words.length };
  });
  const avgLength = docs.reduce((sum, d) => sum + d.length, 0) / Math.max(1, docs.length);
  return { docs, df, avgLength };
}

const K1 = 1.4;
const B = 0.75;

export interface RetrieveOptions { limit?: number; maxChars?: number }

// Ways visitors phrase things that the site words differently. Expansions only add terms.
const SYNONYMS: Record<string, string[]> = {
  grant: ["scheme", "funding"], scheme: ["grant"], investor: ["funder", "vc", "angel"], vc: ["venture", "investor"],
  money: ["funding", "grant"], event: ["meetup", "breakfast"], meetup: ["event"], cost: ["price", "free", "fee", "plan"],
  price: ["plan", "free"], fee: ["price", "free"], join: ["apply", "member"], apply: ["join"], govt: ["government"],
  mentor: ["mentorship"], customer: ["sale", "connect"], intro: ["introduction", "connect"], introduction: ["connect"],
};

function expand(words: string[]): string[] {
  return [...new Set(words.flatMap((w) => [w, ...(SYNONYMS[w] ?? [])]))];
}

/** Best-matching sections, highest first, within a character budget for the prompt. */
export function retrieve(index: RetrievalIndex, question: string, { limit = 8, maxChars = 14_000 }: RetrieveOptions = {}): Chunk[] {
  const q = expand(terms(question));
  if (q.length === 0) return [];
  const n = index.docs.length;
  const scored: { chunk: Chunk; score: number }[] = [];
  for (const d of index.docs) {
    let score = 0;
    for (const w of q) {
      const f = d.tf.get(w);
      if (!f) continue;
      const df = index.df.get(w) ?? 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.length) / index.avgLength)));
    }
    if (score > 0) scored.push({ chunk: d.chunk, score });
  }
  scored.sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id));

  const out: Chunk[] = [];
  let used = 0;
  for (const { chunk } of scored) {
    if (out.length >= limit) break;
    if (used + chunk.text.length > maxChars) continue;
    out.push(chunk);
    used += chunk.text.length;
  }
  return out;
}
