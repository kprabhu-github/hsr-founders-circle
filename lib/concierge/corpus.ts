// What the site assistant may answer from: the same public Markdown copies served at /*.md,
// split into sections. Built from the site's own data modules, so it never contains member
// records, and sample content keeps the "sample" labels the Markdown copies give it.
import { MARKDOWN_PAGES, renderMarkdownPage } from "../ai-readable/pages.ts";
import { FUNDERS } from "../funding/directory.ts";
import { SITE_POSTS } from "../blog/site.ts";
import { getSearchIndex } from "../search/entries.ts";

export interface Chunk {
  id: string;
  title: string; // "Page title · Section"
  path: string; // site path of the HTML page, e.g. "/programs"
  text: string;
}

const MAX_CHUNK_CHARS = 2400;

/** Splits one Markdown copy into sections at "## " headings, then long sections at paragraphs. */
export function chunkMarkdown(path: string, markdown: string): Chunk[] {
  const lines = markdown.split("\n");
  const pageTitle = (lines[0] ?? "").replace(/^#\s+/, "").trim() || path;
  const body = lines.slice(1).join("\n");
  const parts = body.split(/\n(?=## )/);
  const chunks: Chunk[] = [];
  for (const part of parts) {
    const heading = part.startsWith("## ") ? part.slice(3, part.indexOf("\n") === -1 ? undefined : part.indexOf("\n")).trim() : "";
    const text = part.replace(/^Web page: .*$/m, "").trim();
    if (!text) continue;
    const title = heading ? `${pageTitle} · ${heading}` : pageTitle;
    for (const piece of splitLong(text)) chunks.push({ id: `${path}#${chunks.length}`, title, path, text: piece });
  }
  return chunks;
}

function splitLong(text: string): string[] {
  if (text.length <= MAX_CHUNK_CHARS) return [text];
  const out: string[] = [];
  let current = "";
  for (const para of text.split(/\n{2,}/)) {
    if (current && current.length + para.length + 2 > MAX_CHUNK_CHARS) {
      out.push(current);
      current = "";
    }
    current = current ? `${current}\n\n${para}` : para.slice(0, MAX_CHUNK_CHARS);
  }
  if (current) out.push(current);
  return out;
}

// Pages that have no Markdown copy (Circle Connect, membership, mentorship, each tool) still get
// a short entry from the site-search index, so the assistant can point people to them.
const PRIVATE_PATHS = /^\/(member|admin|login|account-unavailable|api)(\/|$)/;

function pageEntryChunks(): Chunk[] {
  return getSearchIndex()
    .filter((e) => (e.kind === "page" || e.kind === "tool") && !PRIVATE_PATHS.test(e.href))
    .map((e, i) => {
      const path = e.href.split("#")[0] || "/";
      return { id: `entry:${i}`, title: e.title, path, text: `${e.title}: ${e.description}` };
    });
}

export function buildCorpus(now: Date = new Date()): Chunk[] {
  const paths = [
    ...MARKDOWN_PAGES.map((p) => p.path),
    ...FUNDERS.map((f) => `/resources/funding/${f.slug}`),
    ...SITE_POSTS.map((p) => `/resources/blogs/${p.slug}`),
  ];
  const seen = new Set<string>();
  const chunks: Chunk[] = [];
  for (const path of paths) {
    if (seen.has(path)) continue;
    seen.add(path);
    const md = renderMarkdownPage(path, now);
    if (md) chunks.push(...chunkMarkdown(path, md));
  }
  return [...chunks, ...pageEntryChunks()];
}

// Events and deadlines depend on today's date, so rebuild the corpus every few minutes.
const CORPUS_TTL_MS = 5 * 60 * 1000;
let cached: { at: number; chunks: Chunk[] } | null = null;

export function getCorpus(now: Date = new Date()): Chunk[] {
  if (!cached || now.getTime() - cached.at > CORPUS_TTL_MS) cached = { at: now.getTime(), chunks: buildCorpus(now) };
  return cached.chunks;
}
