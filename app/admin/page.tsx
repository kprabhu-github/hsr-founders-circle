import Link from "next/link";
import AdminDashboard from "@/components/AdminDashboard";
import AccountBar from "@/components/AccountBar";
import { requireMember } from "@/lib/auth/session";
import Illustration from "@/components/Illustration";

export const metadata = { title: "Super Admin" };
// Per-member page: never cache.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const member = await requireMember("/admin");

  if (!member.isSuperAdmin) {
    return (
      <>
        <AccountBar member={member} />
        <div className="join-page">
          <div className="join-form-wrap">
            <div className="form-paper access-denied">
              <Illustration name="shield" className="intro-art" />
              <h1>Admin access only</h1>
              <p className="form-subtitle">
                Your account doesn&rsquo;t have the Super Admin role. If you think it should, ask an existing Super Admin
                to grant it.
              </p>
              <Link href="/member" className="button button-red">Go to the member portal</Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AccountBar member={member} />
      <AdminDashboard />
    </>
  );
}
