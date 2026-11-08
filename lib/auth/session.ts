import "server-only";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { ensureDevBypassMember, findMemberById, isSuperAdmin, type MemberStatus } from "@/lib/members";
import { getDevBypassRole } from "@/lib/auth/dev-bypass";

export type { MemberStatus };

export interface CurrentMember {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  status: MemberStatus;
  memberSince: Date;
  chapterName: string | null;
  isSuperAdmin: boolean;
  /** True when signed in through the local-development bypass, not Google. */
  isDevBypass: boolean;
}

/** Identity comes from the signed Auth.js session; status and roles from MySQL. */
async function getSessionMemberId(): Promise<string | null> {
  // Local development only: AUTH_DEV_BYPASS=admin|member skips Google sign-in.
  // getDevBypassRole() always returns null in production builds.
  const bypassRole = getDevBypassRole();
  if (bypassRole) return ensureDevBypassMember(bypassRole);

  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

/** True when a valid session exists, even if the member record is missing or blocked. */
export async function hasSession(): Promise<boolean> {
  return (await getSessionMemberId()) !== null;
}

/** The signed-in member, or null if signed out or the account no longer exists. */
export async function getCurrentMember(): Promise<CurrentMember | null> {
  const memberId = await getSessionMemberId();
  if (!memberId) return null;

  const [account, superAdmin] = await Promise.all([findMemberById(memberId), isSuperAdmin(memberId)]);
  if (!account) return null;

  return { ...account, isSuperAdmin: superAdmin, isDevBypass: getDevBypassRole() !== null };
}

const BLOCKED_STATUSES: ReadonlySet<MemberStatus> = new Set(["suspended", "deleted"]);

/**
 * For pages that need a signed-in member in good standing. Signed-out visitors go
 * to /login; suspended, closed or missing accounts go to /account-unavailable.
 * Database errors propagate to the error boundary instead of granting access.
 */
export async function requireMember(returnTo: string): Promise<CurrentMember> {
  const memberId = await getSessionMemberId();
  if (!memberId) redirect(`/login?next=${encodeURIComponent(returnTo)}`);

  const member = await getCurrentMember();
  if (!member || BLOCKED_STATUSES.has(member.status)) redirect("/account-unavailable");
  return member;
}
