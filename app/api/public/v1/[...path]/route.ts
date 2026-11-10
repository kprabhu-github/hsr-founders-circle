import { NextResponse, type NextRequest } from "next/server";
import { apiHeaders, handlePublicApi } from "@/lib/ai-readable/api";

// Read-only public API. Only public site content; see lib/ai-readable/api.ts.

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const query = Object.fromEntries(request.nextUrl.searchParams);
  const { status, body } = handlePublicApi((await params).path, query);
  return NextResponse.json(body, { status, headers: apiHeaders(status) });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: apiHeaders(200) });
}
