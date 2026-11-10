import { PUBLIC_CACHE_CONTROL } from "@/lib/ai-readable/api";
import { renderMarkdownPage } from "@/lib/ai-readable/pages";
import { absoluteUrl, isSiteIndexable } from "@/lib/ai-readable/site";

// Markdown copies of public pages. next.config.ts rewrites "/events.md" to "/md/events"
// and "/index.md" to "/md/index". Each copy points search engines at its HTML page.

export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const segments = (await params).path ?? [];
  const pagePath = `/${segments.join("/")}`;
  const markdown = renderMarkdownPage(pagePath === "/index" ? "/" : pagePath);
  if (markdown === null) {
    return new Response("Not found. See /llms.txt for the pages that have a Markdown copy.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }
  const canonical = absoluteUrl(pagePath === "/index" ? "/" : pagePath);
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": PUBLIC_CACHE_CONTROL,
      Link: `<${canonical}>; rel="canonical"`,
      ...(isSiteIndexable ? {} : { "X-Robots-Tag": "noindex" }),
    },
  });
}
