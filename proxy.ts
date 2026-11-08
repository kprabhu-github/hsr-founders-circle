import { NextResponse, type NextRequest } from "next/server";
import { getDevBypassRole } from "@/lib/auth/dev-bypass";

// Auth.js (next-auth v4) session cookie names: plain on http, __Secure- on https.
const SESSION_COOKIES = ["next-auth.session-token", "__Secure-next-auth.session-token"];

/**
 * Fast, optimistic redirect to /login when there is no session cookie at all.
 * The real checks (valid session, account status, roles) run on the server inside
 * each protected page via lib/auth/session.ts.
 */
export function proxy(request: NextRequest) {
  const hasSessionCookie = SESSION_COOKIES.some((name) => request.cookies.has(name));
  // Local-development bypass (never active in production builds).
  if (hasSessionCookie || getDevBypassRole()) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(loginUrl);
}

// Must be a literal: Next.js reads it at build time. Keep in sync with lib/auth/session.ts callers.
export const config = {
  matcher: ["/member", "/member/:path*", "/admin", "/admin/:path*"],
};
