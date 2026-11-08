"use client";

import MemberCard, { type MemberCardProps } from "@/components/MemberCard";

const STATUS_LABEL: Record<MemberCardProps["status"], string> = {
  application: "Application under review",
  active: "Member",
  waitlisted: "On the waitlist",
  suspended: "Membership paused",
  deleted: "Membership closed",
};

/** The member card with the member's real details beside it — the "My profile" block. */
export default function MemberProfileCard(card: MemberCardProps) {
  const since = new Date(card.memberSince).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  return (
    <div className="profile-card-row">
      <MemberCard {...card} />
      <dl className="profile-facts">
        <div><dt>Name</dt><dd>{card.fullName}</dd></div>
        <div><dt>Member since</dt><dd>{since}</dd></div>
        <div><dt>Chapter</dt><dd>{card.chapterName ?? "Not assigned yet"}</dd></div>
        <div><dt>Status</dt><dd>{STATUS_LABEL[card.status]}</dd></div>
      </dl>
    </div>
  );
}
