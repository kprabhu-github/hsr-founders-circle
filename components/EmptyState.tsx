import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
}

/** Honest "not here yet" panel used on the live site instead of placeholder content. */
export default function EmptyState({ Icon, title, body, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><Icon size={26} aria-hidden="true" /></span>
      <h2>{title}</h2>
      <p>{body}</p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="button button-red">{actionLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>
      )}
    </div>
  );
}
