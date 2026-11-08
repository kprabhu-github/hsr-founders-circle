import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";
import { getSiteOrigin } from "@/lib/auth/site-origin";

/** Google sends the user back here with a one-time code; swap it for a session. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = getSiteOrigin(request);
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  const providerError = searchParams.get("error_description") ?? searchParams.get("error");
  if (providerError) {
    console.error("[auth] OAuth provider returned an error", { providerError });
    return NextResponse.redirect(`${origin}/login?error=provider&next=${encodeURIComponent(next)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code&next=${encodeURIComponent(next)}`);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("[auth] code exchange failed", { error: error.message });
    return NextResponse.redirect(`${origin}/login?error=exchange&next=${encodeURIComponent(next)}`);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
