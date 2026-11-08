import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export interface MeResponse {
  signedIn: boolean;
  firstName?: string;
}

/**
 * Minimal "who am I" for the site header. Returns only a first name — never email,
 * status or roles — and is never cached, because it is per-visitor.
 */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const member = await getCurrentMember();
    const body: MeResponse = member
      ? { signedIn: true, firstName: member.fullName.trim().split(/\s+/)[0] || "there" }
      : { signedIn: false };
    return NextResponse.json(body, { headers });
  } catch (error) {
    console.error("[api/me] could not load the current member", error);
    return NextResponse.json({ signedIn: false } satisfies MeResponse, { status: 500, headers });
  }
}
