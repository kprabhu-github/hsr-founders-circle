// Entries for /sitemap.xml. Public pages only: no member, admin, login or API routes, and
// never sample content, even on a preview deployment.
import { POSTS } from "../blog/posts.ts";
import { BLOG_CATEGORY_SLUGS } from "../blog/types.ts";
import { FUNDERS, DIRECTORY_LAST_CHECKED } from "../funding/directory.ts";
import { IDEA_TOOLS } from "../idea-tools/registry.ts";
import { JOURNEY_STAGES } from "../journey/stages.ts";
import { absoluteUrl } from "./site.ts";

export interface SitemapEntry {
  url: string;
  lastModified?: string;
}

/** Public, always-on pages. Keep in step with the app/ routes that need no sign-in. */
export const PUBLIC_PAGE_PATHS: readonly string[] = [
  "/", "/about", "/join", "/events", "/programs", "/programs/circle-connect", "/programs/pitch-ready", "/circles",
  "/founders", "/membership", "/partners", "/mentorship/get-a-mentor", "/mentorship/become-a-mentor",
  "/resources", "/resources/journey", "/resources/funding", "/resources/tools", "/resources/templates", "/resources/government-support",
  "/resources/investors", "/resources/speakers", "/resources/startup-news", "/resources/blogs", "/ask", "/privacy",
];

export function sitemapEntries(): SitemapEntry[] {
  const published = POSTS.filter((p) => p.status === "published");
  const categoriesWithPosts = BLOG_CATEGORY_SLUGS.filter((c) => published.some((p) => p.category === c));
  return [
    ...PUBLIC_PAGE_PATHS.map((path) => ({ url: absoluteUrl(path) })),
    ...JOURNEY_STAGES.map((s) => ({ url: absoluteUrl(`/resources/journey/${s.slug}`) })),
    ...IDEA_TOOLS.map((t) => ({ url: absoluteUrl(`/resources/tools/${t.slug}`) })),
    ...FUNDERS.map((f) => ({ url: absoluteUrl(`/resources/funding/${f.slug}`), lastModified: f.lastChecked || DIRECTORY_LAST_CHECKED })),
    ...categoriesWithPosts.map((c) => ({ url: absoluteUrl(`/resources/blogs/category/${c}`) })),
    ...published.map((p) => ({ url: absoluteUrl(`/resources/blogs/${p.slug}`), lastModified: p.updatedAt ?? p.publishedAt })),
  ];
}
