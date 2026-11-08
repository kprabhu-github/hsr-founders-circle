import Link from "next/link";
import { ArrowUpRight, CalendarClock, MapPin } from "lucide-react";
import { daysUntil, liveStatus, type LiveStatus } from "@/lib/funding/filter";
import { STAGE_LABELS, TYPE_LABELS, type Funder } from "@/lib/funding/types";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function formatDeadline(deadline: string): string {
  return dateFmt.format(new Date(`${deadline}T00:00:00`));
}

const STATUS: Record<LiveStatus, { label: string; tone: string }> = {
  "closing-soon": { label: "Closing soon", tone: "warn" },
  open: { label: "Open", tone: "good" },
  rolling: { label: "Open any time", tone: "good" },
  closed: { label: "Closed", tone: "muted" },
  unknown: { label: "Check their site", tone: "neutral" },
};

export function StatusPill({ funder, today }: { funder: Funder; today: Date }) {
  const s = liveStatus(funder, today);
  const days = daysUntil(funder.deadline, today);
  const extra = s === "closing-soon" && days !== null ? (days === 0 ? " · today" : ` · ${days} day${days === 1 ? "" : "s"}`) : "";
  return <span className={`status-pill tone-${STATUS[s].tone}`}>{STATUS[s].label}{extra}</span>;
}

/** Only link out to http(s) URLs from our own data file. */
export function safeHref(url: string | null): string | undefined {
  return url && /^https?:\/\//.test(url) ? url : undefined;
}

export function FunderCard({ funder, today }: { funder: Funder; today: Date }) {
  const apply = safeHref(funder.applyUrl);
  return (
    <article className="funder-card">
      <div className="funder-card-top">
        <span className="funder-type">{TYPE_LABELS[funder.type]}</span>
        <StatusPill funder={funder} today={today} />
      </div>
      <h3><Link href={`/resources/funding/${funder.slug}`}>{funder.name}</Link></h3>
      <p className="funder-summary">{funder.summary}</p>
      <dl className="funder-facts">
        <div><dt>Stage</dt><dd>{funder.stages.length ? funder.stages.map((s) => STAGE_LABELS[s]).join(", ") : "Not published"}</dd></div>
        <div><dt>Cheque</dt><dd>{funder.cheque?.text ?? "Not published"}</dd></div>
      </dl>
      {funder.sectors.length > 0 && <ul className="funder-sectors">{funder.sectors.slice(0, 4).map((s) => <li key={s}>{s}</li>)}{funder.sectors.length > 4 && <li>+{funder.sectors.length - 4}</li>}</ul>}
      <div className="funder-card-foot">
        <span className="funder-meta">
          {funder.city && <span><MapPin size={13} aria-hidden="true" />{funder.city}</span>}
          {funder.deadline && <span><CalendarClock size={13} aria-hidden="true" />{formatDeadline(funder.deadline)}</span>}
        </span>
        <span className="funder-actions">
          <Link href={`/resources/funding/${funder.slug}`} className="funder-link">Details<span className="visually-hidden"> about {funder.name}</span></Link>
          {apply && <a href={apply} target="_blank" rel="noopener noreferrer" className="funder-link funder-apply">Apply <ArrowUpRight size={14} aria-hidden="true" /><span className="visually-hidden"> to {funder.name} (opens their site)</span></a>}
        </span>
      </div>
    </article>
  );
}
