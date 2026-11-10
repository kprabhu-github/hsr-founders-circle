import type { MetadataRoute } from "next";
import { absoluteUrl, isSiteIndexable } from "@/lib/ai-readable/site";

// Closed to all crawlers until SITE_INDEXABLE=true (set at launch). Once open, AI assistants
// and search engines may read public pages, llms.txt and the Markdown copies; private areas stay out.
export default function robots(): MetadataRoute.Robots {
  if (!isSiteIndexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/member", "/admin", "/login", "/account-unavailable", "/api/auth", "/api/me", "/api/health", "/api/search", "/md/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
