import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight, ShieldCheck } from "lucide-react";
import { FunderCard, StatusPill, formatDeadline, safeHref } from "@/components/funding/FunderCard";
import { CtaBand } from "@/components/PageSections";
import { FUNDERS, getFunder } from "@/lib/funding/directory";
import { relatedFunders } from "@/lib/funding/filter";
import { APPLICATION_LABELS, OFFER_LABELS, STAGE_LABELS, TYPE_LABELS } from "@/lib/funding/types";

type Params = { slug: string };

export const dynamicParams = false;
export const revalidate = 86_400;

export function generateStaticParams(): Params[] {
  return FUNDERS.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const f = getFunder((await params).slug);
  if (!f) return {};
  return { title: `${f.name}: ${TYPE_LABELS[f.type]}`, description: f.summary };
}

const todayInIndia = () => new Date(`${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())}T12:00:00`);

export default async function FunderPage({ params }: { params: Promise<Params> }) {
  const f = getFunder((await params).slug);
  if (!f) notFound();
  const today = todayInIndia();
  const apply = safeHref(f.applyUrl);
  const site = safeHref(f.websiteUrl);
  const source = safeHref(f.sourceUrl);
  const related = relatedFunders(f, FUNDERS);
  const rows: [string, string][] = [
    ["Type", TYPE_LABELS[f.type]],
    ["What they offer", f.offers ? OFFER_LABELS[f.offers] : "Not published"],
    ["Stage", f.stages.length ? f.stages.map((s) => STAGE_LABELS[s]).join(", ") : "Not published"],
    ["Cheque size", f.cheque?.text ?? "Not published"],
    ["Sectors", f.sectors.length ? f.sectors.join(", ") : "Not published"],
    ["Based in", [f.city, f.location === "global" ? "Global" : "India"].filter(Boolean).join(" · ")],
    ["Applications", f.deadline ? `Close ${formatDeadline(f.deadline)}` : APPLICATION_LABELS[f.applications]],
  ];

  return (
    <div className="page-shell page-shell-full">
      <div className="container funder-page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources">Resources</Link><ChevronRight size={13} aria-hidden="true" />
          <Link href="/resources/funding">Funding directory</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{f.name}</span>
        </nav>
        <div className="funder-hero">
          <div>
            <span className="eyebrow">{TYPE_LABELS[f.type]}</span>
            <h1>{f.name}</h1>
            <p>{f.summary}</p>
            <div className="funder-hero-actions">
              {apply && <a className="button button-red" href={apply} target="_blank" rel="noopener noreferrer">Apply on their site <ArrowUpRight size={16} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>}
              {site && <a className="button button-light" href={site} target="_blank" rel="noopener noreferrer">Visit website <ArrowUpRight size={16} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>}
            </div>
          </div>
          <aside className="funder-panel" aria-label="Key facts">
            <div className="funder-panel-head"><span>Status</span><StatusPill funder={f} today={today} /></div>
            <dl>{rows.map(([dt, dd]) => <div key={dt}><dt>{dt}</dt><dd>{dd}</dd></div>)}</dl>
            {f.cohortNote && <p className="funder-cohort">{f.cohortNote}</p>}
            <p className="funder-source"><ShieldCheck size={14} aria-hidden="true" /><span>From {source ? <a href={source} target="_blank" rel="noopener noreferrer">their official site</a> : "their official site"}, checked {formatDeadline(f.lastChecked)}. Confirm details there before applying.</span></p>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="funder-related" aria-labelledby="related-heading">
            <h2 id="related-heading">Similar funders</h2>
            <div className="funder-grid">{related.map((r) => <FunderCard key={r.slug} funder={r} today={today} />)}</div>
          </section>
        )}
      </div>
      <CtaBand title={<>Want a warm <span>introduction?</span></>} body="Prepare with founders who've raised, and ask for introductions where there's genuine fit." href="/resources/investors" label="Investor readiness" />
    </div>
  );
}
