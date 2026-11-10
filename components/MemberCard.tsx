"use client";

import { useId, useRef } from "react";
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

/** Short form for the narrow glass strip on the card; the full line is in the label and beside the card. */
const STATUS_SHORT: Record<MemberStatus, string> = {
  application: "In review",
  active: "Member",
  waitlisted: "Waitlist",
  suspended: "Paused",
  deleted: "Closed",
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
  const joined = new Date(memberSince);
  const since = joined.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  const sinceYear = joined.toLocaleDateString("en-IN", { year: "numeric", timeZone: "Asia/Kolkata" });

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

  const place = chapterName ?? "Bengaluru";

  return (
    <div className="member-card-stage">
      <div
        ref={cardRef}
        className="member-card"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        role="img"
        aria-label={`Founder Circle membership card for ${fullName}. ${STATUS_LINE[status]}, since ${since}. ${place}.`}
      >
        {/* Top band: wordmark, then city and mark after a seam. */}
        <div className="mc-panel mc-brand" aria-hidden="true">
          <span className="mc-wordmark">Founder <b>Circle</b></span>
          <span className="mc-lower">
            <span className="mc-place">{place}</span>
            <CircleMark />
          </span>
        </div>
        {/* Middle band: chip */}
        <div className="mc-panel mc-chip-panel" aria-hidden="true">
          <Chip />
        </div>
        {/* Bottom band: the name, then status and join year on tinted glass at the right edge. */}
        <div className="mc-panel mc-identity" aria-hidden="true">
          <span className="mc-glass mc-glass-ink"><span>{STATUS_SHORT[status]}</span></span>
          <span className="mc-glass mc-glass-red"><span>Since {sinceYear}</span></span>
          <span className="mc-name">{fullName}</span>
        </div>
      </div>
    </div>
  );
}

/** Founder Circle mark: an open ring with a red arc, engraved into the metal. */
function CircleMark() {
  return (
    <svg className="mc-mark" viewBox="0 0 32 32" width="26" height="26">
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="52 17.1" transform="rotate(-40 16 16)" />
      <path d="M16 5a11 11 0 0 1 10.6 8" fill="none" stroke="var(--red)" strokeWidth="5" />
    </svg>
  );
}

/** An engraved contact chip, drawn so it reads as part of the metal, not a sticker. */
function Chip() {
  const fillId = `mc-chip-${useId().replace(/:/g, "")}`;
  return (
    <svg className="mc-chip" viewBox="0 0 40 46" width="34" height="39">
      <rect x="1" y="1" width="38" height="44" rx="6" fill={`url(#${fillId})`} stroke="#a9a6a2" />
      <path d="M1 16h12M1 30h12M27 16h12M27 30h12M13 1v14M27 1v14M13 31v14M27 31v14M13 15h14v16H13z" fill="none" stroke="#9c9995" strokeWidth="1.2" />
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3f2f0" />
          <stop offset=".55" stopColor="#d6d4d1" />
          <stop offset="1" stopColor="#ecebe9" />
        </linearGradient>
      </defs>
    </svg>
  );
}
