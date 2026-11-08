import MemberDashboard from "@/components/MemberDashboard";
import MemberWelcome from "@/components/MemberWelcome";
import AccountBar from "@/components/AccountBar";
import { requireMember } from "@/lib/auth/session";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "Member Portal" };

export default async function MemberPage() {
  const member = await requireMember("/member");
  return (
    <>
      <AccountBar member={member} />
      {/* The dashboard is a design prototype with example data; real members see their real status. */}
      {isPreviewMode ? <MemberDashboard /> : <MemberWelcome member={member} />}
    </>
  );
}
