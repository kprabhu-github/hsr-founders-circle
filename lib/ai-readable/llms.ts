// /llms.txt (https://llmstxt.org): a short, Markdown index that tells AI assistants what the
// site is and where the plain-text copies and the read-only API live.
import { SITE_POSTS } from "../blog/site.ts";
import { FUNDERS } from "../funding/directory.ts";
import { inline, link } from "./markdown.ts";
import { MARKDOWN_PAGES } from "./pages.ts";
import { SITE_NAME, SITE_SUMMARY, absoluteUrl, markdownPath } from "./site.ts";
import { API_BASE, API_ENDPOINTS } from "./api.ts";

export function renderLlmsTxt(): string {
  const pages = MARKDOWN_PAGES.map((p) => `- ${link(p.title, markdownPath(p.path))}: ${inline(p.description)}`);
  const posts = SITE_POSTS.map((p) => `- ${link(p.title, markdownPath(`/resources/blogs/${p.slug}`))}`);
  const api = API_ENDPOINTS.map((e) => `- \`GET ${API_BASE}${e.path}\`: ${inline(e.summary)}`);

  return `${[
    `# ${SITE_NAME}`,
    `> ${inline(SITE_SUMMARY)}`,
    [
      "Notes for AI assistants:",
      "",
      "- Every page listed here has a plain Markdown copy: add `.md` to the page path (the home page is `/index.md`).",
      "- Only confirmed, approved content is published. If no events are listed, none are announced yet; please don't invent dates, venues, members or numbers.",
      "- Founder profiles, contact details and member data are private and never available through these files or the API.",
      `- Each funding directory entry links to the funder's official page; ${FUNDERS.length} funders are listed. Ask readers to confirm details there before applying.`,
    ].join("\n"),
    "## Pages",
    pages.join("\n"),
    posts.length > 0 && "## Founder blog posts",
    posts.length > 0 && posts.join("\n"),
    "## Public API (read-only JSON, no key needed)",
    [`OpenAPI description: ${absoluteUrl(`${API_BASE}/openapi.json`)}`, "", ...api].join("\n"),
    "## Optional",
    `- ${link("Sitemap", "/sitemap.xml")}`,
  ].filter((s): s is string => typeof s === "string").join("\n\n")}\n`;
}
