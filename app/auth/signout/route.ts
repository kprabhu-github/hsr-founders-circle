import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSiteOrigin } from "@/lib/auth/site-origin";

/** POST-only so a link or image on another site cannot sign members out. */
export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error("[auth] sign-out failed", { error: error.message });
  }
  return NextResponse.redirect(new URL("/", getSiteOrigin(request)), { status: 303 });
}
