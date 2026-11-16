import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import Illustration, { type IllustrationName } from "@/components/Illustration";
import SurrealArt, { SURREAL_NAMES, type SurrealName } from "@/components/SurrealArt";

interface EmptyStateProps {
  Icon: LucideIcon;
  /** Optional line illustration shown instead of the icon. */
  art?: IllustrationName | SurrealName;
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
}

/** Honest "not here yet" panel used on the live site instead of placeholder content. */
export default function EmptyState({ Icon, art, title, body, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <div className="empty-state">
      {art ? ((SURREAL_NAMES as readonly string[]).includes(art) ? <SurrealArt name={art as SurrealName} className="empty-state-art" /> : <Illustration name={art as IllustrationName} className="empty-state-art" />) : <span className="empty-state-icon"><Icon size={26} aria-hidden="true" /></span>}
      <h2>{title}</h2>
      <p>{body}</p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="button button-red">{actionLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>
      )}
    </div>
  );
}
