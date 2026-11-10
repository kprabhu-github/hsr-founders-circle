// Small, dependency-free Markdown builders. All text from data files goes through `inline`,
// so a stray "*" or "[" in a title can't change the meaning of the document.
import { absoluteUrl } from "./site.ts";

const INLINE_SPECIALS = /[\\`*_[\]<>|]/g;

/** Escapes characters that Markdown would treat as formatting, and flattens line breaks. */
export function inline(text: string): string {
  return text.replace(/\s*\n\s*/g, " ").replace(INLINE_SPECIALS, (ch) => `\\${ch}`);
}

/** A link. Site paths ("/events") become absolute URLs so the copy works out of context. */
export function link(text: string, href: string): string {
  const url = href.startsWith("/") ? absoluteUrl(href) : href;
  return `[${inline(text)}](<${url.replace(/[<>\s]/g, encodeURIComponent)}>)`;
}

export function bullets(items: readonly string[]): string {
  return items.map((item) => `- ${item}`).join("\n");
}

export function numbered(items: readonly string[]): string {
  return items.map((item, i) => `${i + 1}. ${item}`).join("\n");
}

/** A fenced block whose fence is longer than any backtick run inside, so it can't be closed early. */
export function codeBlock(text: string): string {
  const longestRun = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  return `${fence}text\n${text}\n${fence}`;
}

export interface MarkdownDoc {
  title: string;
  summary: string;
  /** Site path of the HTML page this copy mirrors, e.g. "/events". */
  path: string;
  sections: readonly (string | false | null | undefined)[];
}

/** One document: title, summary, canonical link, then sections separated by blank lines. */
export function renderDoc({ title, summary, path, sections }: MarkdownDoc): string {
  const head = [`# ${inline(title)}`, `> ${inline(summary)}`, `Web page: ${absoluteUrl(path)}`];
  const body = sections.filter((s): s is string => typeof s === "string" && s.trim() !== "");
  return `${[...head, ...body].join("\n\n")}\n`;
}
