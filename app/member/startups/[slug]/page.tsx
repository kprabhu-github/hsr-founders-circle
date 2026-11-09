import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowUpRight, ChevronRight, Globe, Linkedin, MapPin } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import ChangeRequestForm from "@/components/startups/ChangeRequestForm";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getMemberAccess } from "@/lib/plans";
import { getStartup, STAGE_LABEL } from "@/lib/startups/directory";
import { shortlistLabels } from "@/lib/startups/display";

export const metadata = { title: "Startup profile", robots: { index: false } };
export const dynamic = "force-dynamic";

function Section({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return <section className="sd-section"><h2>{title}</h2>{text.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</section>;
}

export default async function StartupProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireMember(`/member/startups/${slug}`);
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const access = await getMemberAccess(member.id);
  if (!access.premium) redirect("/member/startups"); // the teaser explains Premium
  const s = await getStartup(slug, access.reason === "staff");
  if (!s) notFound();

  const facts: [string, string | null][] = [
    ["Sector", s.sector], ["City", s.city], ["Stage", s.stage ? STAGE_LABEL[s.stage] : null], ["Business model", s.businessModel],
    ["Team size", s.teamSize], ["Funding", s.fundingStatus],
  ];

  return (
    <>
      <AccountBar member={member} />
      <div className="page-shell cc-shell">
        <div className="container sd-profile">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/member">Member portal</Link><ChevronRight size={13} aria-hidden="true" />
            <Link href="/member/startups">Startup directory</Link><ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">{s.name}</span>
          </nav>
          {s.status === "hidden" && <p className="cc-banner sd-hidden-note" role="status">Hidden from members. You can see it because you&rsquo;re staff.</p>}
          <header className="sd-profile-head">
            <span className="sd-avatar is-large" aria-hidden="true">{s.name.charAt(0).toUpperCase()}</span>
            <div>
              <h1>{s.name}</h1>
              <p className="sd-meta">{s.city && <><MapPin size={14} aria-hidden="true" /> {s.city}</>}{s.sector && <> · {s.sector}</>}</p>
              {shortlistLabels(s.editions).length > 0 && <div className="sd-chips">{shortlistLabels(s.editions).map((l) => <span key={l} className="is-tag">{l}</span>)}</div>}
            </div>
            {s.websiteUrl && <a className="button button-light" href={s.websiteUrl} target="_blank" rel="noopener noreferrer nofollow"><Globe size={15} aria-hidden="true" /> Website <ArrowUpRight size={14} aria-hidden="true" /></a>}
          </header>

          <div className="sd-profile-body">
            <div className="sd-profile-main">
              <Section title="What they do" text={s.description} />
              <Section title="The problem" text={s.problem} />
              <Section title="Who they serve" text={s.targetCustomer} />
              <Section title="What makes them different" text={s.usps} />
            </div>
            <aside className="sd-profile-side">
              <dl className="sd-facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {s.founders.length > 0 && (
                <section className="sd-founders" aria-labelledby="founders-h">
                  <h2 id="founders-h">Founders</h2>
                  <ul>{s.founders.map((f) => (
                    <li key={f.name}><span>{f.name}</span>{f.linkedinUrl && <a href={f.linkedinUrl} target="_blank" rel="noopener noreferrer nofollow" aria-label={`${f.name} on LinkedIn`}><Linkedin size={15} aria-hidden="true" /></a>}</li>
                  ))}</ul>
                  <p className="cc-note">Reach out with one clear, relevant ask. Bulk or automated outreach isn&rsquo;t allowed and can cost you Premium.</p>
                </section>
              )}
            </aside>
          </div>
          <p className="cc-note">Self-reported by the founders; details may have changed since.</p>
          <ChangeRequestForm slug={s.slug} />
        </div>
      </div>
    </>
  );
}
