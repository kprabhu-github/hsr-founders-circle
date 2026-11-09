import AccountBar from "@/components/AccountBar";
import IntakeWizard from "@/components/circle-connect/IntakeWizard";
import MemberShell, { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getOwnProfile } from "@/lib/circle-connect/profiles";

export const metadata = { title: "Customer Growth Assessment" };
export const dynamic = "force-dynamic";

export default async function IntakePage() {
  const member = await requireMember("/member/customer-growth/intake");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const profile = await getOwnProfile(member.id);
  return (
    <>
      <AccountBar member={member} />
      <MemberShell current="/member/customer-growth/intake" title="Customer growth assessment" intro="One or two questions at a time, about 3–5 minutes. Your answers save as you go and stay private: only you and Circle Connect operators see them.">
        <IntakeWizard initialAnswers={profile?.answers ?? {}} resubmitting={(profile?.version ?? 0) > 0} />
      </MemberShell>
    </>
  );
}
