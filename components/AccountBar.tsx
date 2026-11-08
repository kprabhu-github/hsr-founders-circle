import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import SignOutButton from "@/components/SignOutButton";
import type { CurrentMember, MemberStatus } from "@/lib/auth/session";

const STATUS_LABELS: Record<MemberStatus, string> = {
  application: "Application under review",
  active: "Active member",
  waitlisted: "Waitlisted",
  suspended: "Suspended",
  deleted: "Closed",
};

interface AccountBarProps {
  member: CurrentMember;
}

/** Signed-in strip shown above the member and admin workspaces. */
export default function AccountBar({ member }: AccountBarProps) {
  const initial = member.fullName.trim().charAt(0).toUpperCase() || "M";
  return (
    <div className="account-bar">
      <div className="container account-bar-inner">
        <div className="account-identity">
          {member.avatarUrl ? (
            // Google profile photo; plain <img> keeps it off the Next image optimizer allow-list.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.avatarUrl} alt="" width={32} height={32} referrerPolicy="no-referrer" />
          ) : (
            <span className="demo-avatar" aria-hidden="true">{initial}</span>
          )}
          <div>
            <strong>{member.fullName}</strong>
            <small>{member.email} · {STATUS_LABELS[member.status]}</small>
          </div>
        </div>
        <div className="account-actions">
          {member.isSuperAdmin && (
            <Link href="/admin" className="account-admin-link"><ShieldCheck size={15} aria-hidden="true" />Admin</Link>
          )}
          {member.isDevBypass ? (
            <span className="dev-bypass-pill" title="Remove AUTH_DEV_BYPASS from .env.local to use real Google sign-in">Dev login bypass</span>
          ) : (
            <SignOutButton />
          )}
        </div>
      </div>
    </div>
  );
}
