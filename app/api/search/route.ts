import { NextResponse, type NextRequest } from "next/server";
import { getSearchIndexWithEvents } from "@/lib/search/with-events";
import { KIND_SHORT_LABEL, MAX_QUERY_LENGTH, search } from "@/lib/search/rank";

// Public, read-only search over the site's own content. No personal data goes in or out.

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 30; // the header asks for 24 and groups them by kind

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = (params.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(params.get("limit")) || DEFAULT_LIMIT));
  const results = search(await getSearchIndexWithEvents(), q, limit).map(({ kind, title, href, description }) => ({
    kind, label: KIND_SHORT_LABEL[kind], title, href, description: description.length > 140 ? `${description.slice(0, 137)}…` : description,
  }));
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=120" } });
}
