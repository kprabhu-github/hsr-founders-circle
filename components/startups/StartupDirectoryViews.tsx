import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Crown, Lock, MapPin, Search, Users } from "lucide-react";
import type { DirectoryFilters, Facets, StartupCard } from "@/lib/startups/directory";
import { STAGE_LABEL } from "@/lib/startups/directory";
import { normalizeShortlist, pageItems, shortlistLabels } from "@/lib/startups/display";

// Server-rendered views for the startup directory. The teaser shows aggregates only:
// no startup names or details are sent to members without access.

const MODELS = ["B2B", "B2C", "B2B2C", "D2C", "B2G"];

export function DirectoryFilterBar({ facets, f }: { facets: Facets; f: DirectoryFilters }) {
  return (
    <form className="sd-filters" method="get" role="search" aria-label="Filter startups">
      <label className="sd-search"><Search size={16} aria-hidden="true" /><span className="visually-hidden">Search startups</span>
        <input type="search" name="q" defaultValue={f.q ?? ""} placeholder="Name, problem or sector" maxLength={60} />
      </label>
      <label>Sector<select name="sector" defaultValue={f.sector ?? ""}><option value="">All sectors</option>{facets.sectors.map(([s, n]) => <option key={s} value={s}>{s} ({n})</option>)}</select></label>
      <label>City<select name="city" defaultValue={f.city ?? ""}><option value="">All cities</option>{facets.cities.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}</select></label>
      <label>Stage<select name="stage" defaultValue={f.stage ?? ""}><option value="">Any stage</option>{facets.stages.map(([s, n]) => <option key={s} value={s}>{STAGE_LABEL[s]} ({n})</option>)}</select></label>
      <label>Model<select name="model" defaultValue={f.model ?? ""}><option value="">Any model</option>{MODELS.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
      <label>Shortlist<select name="tag" defaultValue={normalizeShortlist(f.tag) ?? ""}><option value="">All startups</option>{facets.tags.map(([t, n]) => <option key={t} value={t}>{t} ({n})</option>)}</select></label>
      <div className="sd-filter-actions"><button type="submit" className="button button-red">Apply</button><Link href="/member/startups" className="text-button">Reset</Link></div>
    </form>
  );
}

export function StartupCardView({ c }: { c: StartupCard }) {
  const tag = shortlistLabels(c.editions)[0];
  return (
    <Link href={`/member/startups/${c.slug}`} className="sd-card">
      <div className="sd-card-head">
        <span className="sd-avatar" aria-hidden="true">{c.name.charAt(0).toUpperCase()}</span>
        <div><h3>{c.name}</h3><span className="sd-meta">{[c.sector, c.city].filter(Boolean).join(" · ")}</span></div>
      </div>
      <p>{c.summary}</p>
      <div className="sd-chips">
        {c.stage && <span>{STAGE_LABEL[c.stage]}</span>}
        {c.businessModel && <span>{c.businessModel}</span>}
        {tag && <span className="is-tag">{tag}</span>}
      </div>
      <span className="sd-card-go">View profile <ArrowRight size={14} aria-hidden="true" /></span>
    </Link>
  );
}

export function Pager({ page, pages, f }: { page: number; pages: number; f: DirectoryFilters }) {
  if (pages <= 1) return null;
  const keep = Object.entries(f).filter(([k, v]) => v && k !== "page").map(([k, v]) => [k, String(v)]);
  const href = (p: number) => `?${new URLSearchParams([...keep, ...(p > 1 ? [["page", String(p)]] : [])])}`;
  return (
    <nav className="sd-pager" aria-label="Startup pages">
      {page > 1
        ? <Link className="sd-pager-step" href={href(page - 1)} rel="prev"><ArrowLeft size={15} aria-hidden="true" /><span>Previous</span></Link>
        : <span className="sd-pager-step is-disabled" aria-hidden="true"><ArrowLeft size={15} /><span>Previous</span></span>}
      <ol className="sd-pager-pages">
        {pageItems(page, pages).map((p, i) => (
          <li key={p === "gap" ? `gap-${i}` : p}>
            {p === "gap" ? <span className="sd-pager-gap" aria-hidden="true">…</span>
              : p === page ? <span className="sd-pager-num is-current" aria-current="page" aria-label={`Page ${p}`}>{p}</span>
              : <Link className="sd-pager-num" href={href(p)} aria-label={`Page ${p}`}>{p}</Link>}
          </li>
        ))}
      </ol>
      <span className="sd-pager-compact" aria-hidden="true">{page} / {pages}</span>
      {page < pages
        ? <Link className="sd-pager-step" href={href(page + 1)} rel="next"><span>Next</span><ArrowRight size={15} aria-hidden="true" /></Link>
        : <span className="sd-pager-step is-disabled" aria-hidden="true"><span>Next</span><ArrowRight size={15} /></span>}
    </nav>
  );
}

function Bars({ items, label }: { items: [string, number][]; label: string }) {
  const top = Math.max(1, ...items.map(([, n]) => n));
  return (
    <section className="sd-teaser-block" aria-label={label}>
      <h3>{label}</h3>
      <ul className="bar-list">
        {items.slice(0, 8).map(([k, n]) => (
          <li key={k}><span className="bar-list-row"><span>{k}</span><strong>{n.toLocaleString("en-IN")}</strong></span><span className="bar-track" aria-hidden="true"><span style={{ width: `${Math.max(3, (n / top) * 100)}%` }} /></span></li>
        ))}
      </ul>
    </section>
  );
}

/** What members without Premium see: real totals and breakdowns, redacted sample cards, an upgrade path. */
export function DirectoryTeaser({ facets }: { facets: Facets }) {
  return (
    <div className="sd-teaser">
      <div className="sd-teaser-hero">
        <span className="sd-badge"><Crown size={14} aria-hidden="true" /> Premium</span>
        <h2>{facets.total.toLocaleString("en-IN")} Bharat startups</h2>
        <p>Browse company profiles, what each startup does, the problem it solves, its stage and its founders, filtered by sector, city and shortlist. Listed with the founders&rsquo; written consent.</p>
        <div className="sd-teaser-cta">
          <Link href="/membership" className="button button-red">See Premium <ArrowRight size={16} aria-hidden="true" /></Link>
          <span className="cc-note">During the pilot, organizers switch Premium on for members.</span>
        </div>
      </div>
      <div className="sd-teaser-stats">
        <Bars label="Top sectors" items={facets.sectors} />
        <Bars label="Top cities" items={facets.cities} />
      </div>
      <div className="sd-grid sd-locked" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sd-card">
            <div className="sd-card-head"><span className="sd-avatar"><Building2 size={16} /></span><div><span className="sd-redact" style={{ width: `${55 + i * 10}%` }} /><span className="sd-redact is-short" /></div></div>
            <span className="sd-redact" /><span className="sd-redact" /><span className="sd-redact is-short" />
            <span className="sd-lock"><Lock size={14} /> Premium</span>
          </div>
        ))}
      </div>
      <ul className="sd-teaser-points">
        <li><Search size={16} aria-hidden="true" /> Search by name, problem or sector</li>
        <li><MapPin size={16} aria-hidden="true" /> Filter by city, stage, model and shortlist</li>
        <li><Users size={16} aria-hidden="true" /> Founder names and LinkedIn, never personal emails or phone numbers</li>
      </ul>
    </div>
  );
}
