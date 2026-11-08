const DEFAULT_PATH = "/member";

/**
 * Returns a same-site path to send the user to after sign-in.
 * Anything that could leave the site (absolute URLs, protocol-relative "//host",
 * backslash tricks, control characters) falls back to the member portal,
 * preventing open-redirect abuse of the ?next= parameter.
 */
export function safeRedirectPath(next: string | null | undefined, fallback: string = DEFAULT_PATH): string {
  if (!next || typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\\]/.test(next)) return fallback;
  if (next.startsWith("/auth/")) return fallback;
  return next;
}
