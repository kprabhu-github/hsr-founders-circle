// Local-development login bypass, so /member and /admin can be explored before
// Google OAuth credentials exist. Set AUTH_DEV_BYPASS in .env.local:
//   AUTH_DEV_BYPASS=admin    -> signed in as a local Super Admin
//   AUTH_DEV_BYPASS=member   -> signed in as a local member (application status)
// It is ignored in production builds (NODE_ENV=production), whatever the value.

export type DevBypassRole = "admin" | "member";

export function getDevBypassRole(
  env: { AUTH_DEV_BYPASS?: string; NODE_ENV?: string } = process.env,
): DevBypassRole | null {
  if (env.NODE_ENV === "production") return null;
  const value = env.AUTH_DEV_BYPASS?.trim().toLowerCase();
  if (value === "admin" || value === "member") return value;
  return null;
}
