import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type MemberStatus = "application" | "active" | "waitlisted" | "suspended" | "deleted";

export interface CurrentMember {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  /** False when the sign-up trigger did not create a member_accounts row. */
  hasAccount: boolean;
  status: MemberStatus;
  isSuperAdmin: boolean;
}

/**
 * Returns the signed-in member, or null. Identity comes from getUser(), which
 * validates the session with Supabase Auth rather than trusting the cookie.
 */
export async function getCurrentMember(): Promise<CurrentMember | null> {
  const supabase = await createSupabaseServerClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return null;
  const user = userData.user;

  const [accountResult, adminResult] = await Promise.all([
    supabase.from("member_accounts").select("full_name, avatar_url, status").eq("id", user.id).maybeSingle(),
    supabase.rpc("has_role", { p_role: "super_admin" }),
  ]);

  if (accountResult.error) {
    console.error("[auth] failed to load member account", { userId: user.id, error: accountResult.error.message });
  }
  if (adminResult.error) {
    console.error("[auth] failed to check admin role", { userId: user.id, error: adminResult.error.message });
  }

  const account = accountResult.data;
  return {
    id: user.id,
    email: user.email ?? "",
    fullName: account?.full_name || (user.user_metadata?.full_name as string | undefined) || user.email || "Member",
    avatarUrl: safeAvatarUrl(account?.avatar_url),
    hasAccount: Boolean(account),
    status: (account?.status as MemberStatus | undefined) ?? "application",
    // Fail closed: any error checking the role means no admin access.
    isSuperAdmin: adminResult.error ? false : adminResult.data === true,
  };
}

/** Only https avatars; metadata is user-writable for non-OAuth sign-ups. */
function safeAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

const BLOCKED_STATUSES: ReadonlySet<MemberStatus> = new Set(["suspended", "deleted"]);

/**
 * For pages that need a signed-in member in good standing. Signed-out visitors go
 * to /login; suspended, closed or incomplete accounts go to /account-unavailable.
 */
export async function requireMember(returnTo: string): Promise<CurrentMember> {
  const member = await getCurrentMember();
  if (!member) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  if (!member.hasAccount || BLOCKED_STATUSES.has(member.status)) redirect("/account-unavailable");
  return member;
}
