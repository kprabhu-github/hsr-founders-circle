import { renderLlmsTxt } from "@/lib/ai-readable/llms";
import { isSiteIndexable } from "@/lib/ai-readable/site";

// https://llmstxt.org — an index of the site for AI assistants. Content only changes on deploy.
export const dynamic = "force-static";

export function GET() {
  return new Response(renderLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      ...(isSiteIndexable ? {} : { "X-Robots-Tag": "noindex" }),
    },
  });
}
