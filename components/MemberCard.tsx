"use client";

import { useRef } from "react";
import type { PointerEvent } from "react";
import type { MemberStatus } from "@/lib/auth/session";

// Card shows only what's true for this member today. No verified mark until founder
// verification is actually recorded in the database.
const STATUS_LINE: Record<MemberStatus, string> = {
  application: "Application under review",
  active: "Member",
  waitlisted: "On the waitlist",
  suspended: "Membership paused",
  deleted: "Membership closed",
};

const MAX_TILT_DEG = 5;

export interface MemberCardProps {
  fullName: string;
  memberSince: string; // ISO date, serialised from the server
  chapterName: string | null;
  status: MemberStatus;
}

/** A personal membership card for the member portal. Tilts gently toward the pointer. */
export default function MemberCard({ fullName, memberSince, chapterName, status }: MemberCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const since = new Date(memberSince).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const card = cardRef.current;
    if (!card || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty("--tilt-x", `${(-y * MAX_TILT_DEG).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(x * MAX_TILT_DEG).toFixed(2)}deg`);
    card.style.setProperty("--shine-x", `${((x + 0.5) * 100).toFixed(1)}%`);
  }
  function handleLeave() {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <div className="member-card-stage">
      <div
        ref={cardRef}
        className="member-card"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        role="img"
        aria-label={`Founders Circle membership card for ${fullName}. ${STATUS_LINE[status]}, since ${since}.`}
      >
        <div className="member-card-top" aria-hidden="true">
          <span className="member-card-mark">FOUNDERS<small>CIRCLE</small></span>
          <span className="member-card-city">{chapterName ? chapterName.toUpperCase() : "BENGALURU"}</span>
        </div>
        <div className="member-card-name" aria-hidden="true">{fullName}</div>
        <div className="member-card-bottom" aria-hidden="true">
          <span><small>MEMBER SINCE</small>{since}</span>
          <span><small>STATUS</small>{STATUS_LINE[status]}</span>
        </div>
        <span className="member-card-stripe" aria-hidden="true" />
      </div>
    </div>
  );
}
