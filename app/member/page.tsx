import MemberDashboard from "@/components/MemberDashboard";
import AccountBar from "@/components/AccountBar";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Member Portal" };

export default async function MemberPage() {
  const member = await requireMember("/member");
  return (
    <>
      <AccountBar member={member} />
      <MemberDashboard />
    </>
  );
}
