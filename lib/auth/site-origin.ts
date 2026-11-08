import type { NextRequest } from "next/server";

/**
 * Public origin for redirects. Behind a reverse proxy (e.g. Hostinger) the
 * request URL can carry the internal host, so prefer the configured site URL.
 */
export function getSiteOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  return configured || request.nextUrl.origin;
}
