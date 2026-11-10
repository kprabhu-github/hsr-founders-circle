import { NextResponse } from "next/server";
import { apiHeaders } from "@/lib/ai-readable/api";
import { buildOpenApi } from "@/lib/ai-readable/openapi";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(buildOpenApi(), { headers: apiHeaders(200) });
}
