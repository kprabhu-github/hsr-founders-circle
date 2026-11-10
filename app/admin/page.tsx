import Link from "next/link";
import { Building2, CalendarDays, Handshake } from "lucide-react";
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
      <div className="container cc-admin-link">
        <Link href="/admin/customer-growth" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><Handshake size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>Circle Connect queue · live data</strong>
            <span>Customer-growth cases, opt-in candidates and introduction requests. The dashboard below is a demo with sample figures.</span>
          </span>
          <span className="featured-guide-cta">Open queue</span>
        </Link>
      </div>
      <div className="container cc-admin-link">
        <Link href="/admin/startups" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><Building2 size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>Startup directory and Premium · live data</strong>
            <span>Grant Premium, review correction and removal requests, hide listings and see imports.</span>
          </span>
          <span className="featured-guide-cta">Open</span>
        </Link>
      </div>
      <div className="container cc-admin-link">
        <Link href="/admin/events" className="featured-guide featured-guide-light">
          <span className="featured-guide-icon"><CalendarDays size={26} aria-hidden="true" /></span>
          <span className="featured-guide-copy">
            <strong>Events · live data</strong>
            <span>Create, publish and cancel Circle events. Organizers and Chapter Admins see their own chapter.</span>
          </span>
          <span className="featured-guide-cta">Open</span>
        </Link>
      </div>
      <AdminDashboard />
    </>
  );
}
