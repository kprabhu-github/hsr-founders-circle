import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Check } from "lucide-react";
import Illustration, { type IllustrationName } from "@/components/Illustration";
import SurrealArt, { SURREAL_NAMES, type SurrealName } from "@/components/SurrealArt";

interface EmptyStateProps {
  Icon: LucideIcon;
  /** Optional line illustration shown instead of the icon. */
  art?: IllustrationName | SurrealName;
  /** Small label above the title (split layout only). */
  eyebrow?: string;
  title: string;
  body: string;
  /** Short supporting lines shown as a checklist under the body (split layout only). */
  points?: string[];
  actionHref?: string;
  actionLabel?: string;
}

/** Honest "not here yet" panel used on the live site instead of placeholder content. */
export default function EmptyState({ Icon, art, eyebrow, title, body, points, actionHref, actionLabel }: EmptyStateProps) {
  const content = (
    <>
      {art && eyebrow && <span className="empty-state-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      <p>{body}</p>
      {art && points && points.length > 0 && (
        <ul className="empty-state-points">
          {points.map((point) => (
            <li key={point}><Check size={16} aria-hidden="true" /><span>{point}</span></li>
          ))}
        </ul>
      )}
      {actionHref && actionLabel && (
        <Link href={actionHref} className="button button-red">{actionLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>
      )}
    </>
  );

  if (art) {
    return (
      <div className="empty-state empty-state-split">
        <div className="empty-state-media">
          {(SURREAL_NAMES as readonly string[]).includes(art) ? <SurrealArt name={art as SurrealName} className="empty-state-art" /> : <Illustration name={art as IllustrationName} className="empty-state-art" />}
        </div>
        <div className="empty-state-content">{content}</div>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <span className="empty-state-icon"><Icon size={26} aria-hidden="true" /></span>
      {content}
    </div>
  );
}
