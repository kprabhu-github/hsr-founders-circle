import AccountBar from "@/components/AccountBar";
import MemberShell, { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import PreferencesForm from "@/components/circle-connect/PreferencesForm";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getPreferences } from "@/lib/circle-connect/profiles";

export const metadata = { title: "Helping other founders" };
export const dynamic = "force-dynamic";

export default async function PreferencesPage() {
  const member = await requireMember("/member/customer-growth/preferences");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const prefs = await getPreferences(member.id);
  return (
    <>
      <AccountBar member={member} />
      <MemberShell current="/member/customer-growth/preferences" title="Helping other founders" intro="Choose whether founders can be introduced to you, and for what. An operator reviews every request first, you decide on each one, and your email is shared only if you accept.">
        <PreferencesForm initial={prefs} />
      </MemberShell>
    </>
  );
}
