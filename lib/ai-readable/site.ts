// Site-wide facts the AI-readable layer (llms.txt, Markdown copies, public API, sitemap,
// robots, JSON-LD) needs. Server-only values; nothing here is secret.

export const SITE_NAME = "Founder Circle";
export const SITE_TAGLINE = "Good founders. Better together.";
export const SITE_SUMMARY =
  "A founder-first community rooted in Bengaluru, India. Free to join, with founder verification that never depends on payment. Founders meet at small gatherings, get practical tools and resources, and are introduced to each other only when both sides agree.";

const FALLBACK_SITE_URL = "https://foundercircle.org.in";

/** "https://example.com/" -> "https://example.com". Returns null for anything that isn't an http(s) URL. */
export function normalizeSiteUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const SITE_URL: string = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? FALLBACK_SITE_URL;

/**
 * Search engines and AI crawlers are kept out until leadership approves the launch.
 * Set SITE_INDEXABLE=true on the production server to open the site up; robots.txt,
 * the robots meta tag and the Markdown copies all follow this one switch.
 */
export const isSiteIndexable: boolean = process.env.SITE_INDEXABLE === "true";

/** "/events" -> "https://foundercircle.org.in/events". */
export function absoluteUrl(path: string, base: string = SITE_URL): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, `${base}/`).toString();
}

/** The Markdown copy of a page: "/" -> "/index.md", "/events" -> "/events.md". */
export function markdownPath(pagePath: string): string {
  const clean = pagePath.replace(/\/+$/, "");
  return clean === "" ? "/index.md" : `${clean}.md`;
}
