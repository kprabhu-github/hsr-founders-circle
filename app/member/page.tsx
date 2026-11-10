import MemberDashboard from "@/components/MemberDashboard";
import MemberWelcome from "@/components/MemberWelcome";
import MemberHero from "@/components/MemberHero";
import AccountBar from "@/components/AccountBar";
import { requireMember } from "@/lib/auth/session";
import { isPreviewMode } from "@/lib/preview";
import { isDatabaseConfigured } from "@/lib/db";
import { getEventScope } from "@/lib/events/access";

export const metadata = { title: "Member Portal" };
// Per-member page: never cache.
export const dynamic = "force-dynamic";

export default async function MemberPage() {
  const member = await requireMember("/member");
  const canManageEvents = isDatabaseConfigured() && (await getEventScope(member.id)) !== null;
  return (
    <>
      <AccountBar member={member} />
      {/* The dashboard is a design prototype with example data; real members see their real status. */}
      {isPreviewMode ? (
        <>
          <MemberHero member={member} />
          <MemberDashboard card={{ fullName: member.fullName, memberSince: member.memberSince.toISOString(), chapterName: member.chapterName, status: member.status }} />
        </>
      ) : (
        <MemberWelcome member={member} canManageEvents={canManageEvents} />
      )}
    </>
  );
}
