import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import AdminShell, { NotAnOperator } from "@/components/circle-connect/AdminShell";
import { OperatorIntroCard, SuggestButton, TriagePanel } from "@/components/circle-connect/AdminCaseControls";
import AiMatchNotes from "@/components/circle-connect/AiMatchNotes";
import { MAX_AI_CANDIDATES, isMemberAiEnabled } from "@/lib/circle-connect/ai-notes";
import { isAiConfigured } from "@/lib/idea-tools/ai/claude.server";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getOperatorScope } from "@/lib/circle-connect/access";
import { candidatesForCase, getCase } from "@/lib/circle-connect/admin";
import { ALL_FIELDS, READINESS_LABEL, type Answers } from "@/lib/circle-connect/assessment";
import { PURPOSES, PURPOSE_LABEL, type Purpose } from "@/lib/circle-connect/states";

export const metadata = { title: "Circle Connect case" };
export const dynamic = "force-dynamic";

const TIER_LABEL = { high: "High", possible: "Possible", not_suitable: "Not suitable" } as const;
const when = (d: Date) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function answerText(key: string, a: Answers): string {
  const f = ALL_FIELDS.find((x) => x.key === key);
  const v = a[key];
  if (!f || v === undefined) return "";
  if (f.type === "consent") return v === true ? "Yes" : "No";
  if (f.type === "choice") return f.options?.find((o) => o.key === v)?.label ?? String(v);
  if (f.type === "multi") return (v as string[]).map((k) => f.options?.find((o) => o.key === k)?.label ?? k).join(", ");
  return String(v);
}

export default async function CasePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ purpose?: string }> }) {
  const { id } = await params;
  const member = await requireMember(`/admin/customer-growth/requests/${id}`);
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const scope = await getOperatorScope(member.id);
  if (!scope) return <><AccountBar member={member} /><NotAnOperator /></>;

  const res = await getCase(scope, id);
  if (!res.ok) {
    return (
      <>
        <AccountBar member={member} />
        <AdminShell crumbs={[{ href: "/admin/customer-growth", label: "Circle Connect" }, { label: "Case" }]} title={res.code === "forbidden" ? "Outside your chapters" : "Case not found"}>
          <p>{res.message} <Link href="/admin/customer-growth" className="inline-link">Back to the queue</Link></p>
        </AdminShell>
      </>
    );
  }
  const c = res.data;
  const sp = await searchParams;
  const purpose: Purpose = PURPOSES.includes(sp.purpose as Purpose) ? (sp.purpose as Purpose) : c.purposes[0] ?? "mentor";
  const candidates = await candidatesForCase(scope, id, purpose);
  const aiCount = candidates.ok ? Math.min(MAX_AI_CANDIDATES, candidates.data.filter((a) => a.eligible && a.tier !== "not_suitable").length) : 0;
  const suggested = new Set(c.suggestions.filter((s) => s.purpose === purpose).map((s) => s.candidateId));

  return (
    <>
      <AccountBar member={member} />
      <AdminShell crumbs={[{ href: "/admin/customer-growth", label: "Circle Connect" }, { label: c.member.name }]} title={c.member.name} intro={<>Version {c.version}{c.status === "needs_update" && " · the founder is editing; you're seeing the last submitted version"}{c.member.status !== "active" && ` · account ${c.member.status}`}</>}>
        <div className="cc-case">
          <div className="cc-case-main">
            <section className="cc-card cc-card-wide" aria-labelledby="brief-heading">
              <h2 id="brief-heading">Brief</h2>
              <dl className="cc-brief">
                <div><dt>Offering</dt><dd>{c.brief.offering}</dd></div>
                <div><dt>Model</dt><dd>{c.brief.model}</dd></div>
                <div><dt>Ideal customer</dt><dd>{c.brief.customer}</dd></div>
                <div><dt>Stage and obstacle</dt><dd>{c.brief.stage} · {c.brief.obstacle}</dd></div>
                <div><dt>30-day goal</dt><dd>{c.brief.goal}</dd></div>
                <div><dt>Wants</dt><dd>{c.brief.support.join(", ")}</dd></div>
                {c.brief.link && <div><dt>Link (not fetched)</dt><dd><a href={c.brief.link} target="_blank" rel="noopener noreferrer nofollow">{c.brief.link}</a></dd></div>}
              </dl>
              <details className="cc-outcome">
                <summary>All answers</summary>
                <dl className="cc-brief">{Object.keys(c.answers).map((k) => <div key={k}><dt>{ALL_FIELDS.find((f) => f.key === k)?.label ?? k}</dt><dd>{answerText(k, c.answers)}</dd></div>)}</dl>
              </details>
            </section>

            <section className="cc-section" aria-labelledby="cand-heading">
              <h2 id="cand-heading">Candidates</h2>
              <nav className="cc-tabs is-small" aria-label="Introduction purpose">
                {PURPOSES.map((p) => <Link key={p} href={`?purpose=${p}`} aria-current={p === purpose ? "page" : undefined}>{PURPOSE_LABEL[p]}{c.purposes.includes(p) && " ·  asked for"}</Link>)}
              </nav>
              {c.readiness !== "introduction_ready" && <p className="cc-note">The founder isn&rsquo;t introduction-ready, so they can&rsquo;t request from suggestions yet. Consider guidance first, or change readiness with a reason.</p>}
              {!candidates.ok || candidates.data.length === 0 ? (
                <p className="cc-note">No members have opted in as a {PURPOSE_LABEL[purpose].toLowerCase()} yet. Don&rsquo;t contact anyone outside the opt-in pool.</p>
              ) : (
                <div className="tool-table-wrap">
                  <table className="cc-table">
                    <caption className="visually-hidden">Candidates for {PURPOSE_LABEL[purpose]}, eligible first</caption>
                    <thead><tr><th scope="col">Member</th><th scope="col">Tier</th><th scope="col">Why</th><th scope="col"><span className="visually-hidden">Action</span></th></tr></thead>
                    <tbody>
                      {candidates.data.map((a) => (
                        <tr key={a.memberId} className={a.eligible ? undefined : "is-muted"}>
                          <th scope="row">{a.name}</th>
                          <td>{a.eligible ? <span className={`cc-tier is-${a.tier}`}>{TIER_LABEL[a.tier]}</span> : <span className="cc-tier is-excluded">Excluded</span>}</td>
                          <td className="cc-cell-text">{a.eligible ? <ul className="cc-reasons">{a.reasons.map((r) => <li key={r}>{r}</li>)}</ul> : a.excludedBecause}</td>
                          <td>{a.eligible && a.tier !== "not_suitable" && (suggested.has(a.memberId) ? <span className="cc-flag is-ok">Suggested</span> : <SuggestButton profileId={c.id} candidateId={a.memberId} purpose={purpose} />)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <AiMatchNotes key={purpose} profileId={c.id} purpose={purpose} count={aiCount} ready={isAiConfigured() && isMemberAiEnabled()} />
              <p className="cc-note">Tiers are an illustrative rule-based ranking to validate during the pilot. Matching an industry is not the same as wanting to buy.</p>
            </section>

            <section className="cc-section" aria-labelledby="intros-heading">
              <h2 id="intros-heading">Introduction requests</h2>
              {c.intros.length === 0 ? <p className="cc-note">None yet. The founder requests from the suggestions you make.</p> : <div className="cc-list">{c.intros.map((i) => <OperatorIntroCard key={i.id} profileId={c.id} founderName={c.member.name} intro={i} />)}</div>}
            </section>
          </div>

          <aside className="cc-case-side">
            <section className="cc-card" aria-labelledby="triage-heading">
              <h2 id="triage-heading">Triage</h2>
              {c.readiness && <p className={`cc-readiness is-${c.readiness}`}>{READINESS_LABEL[c.readiness]}{c.override.reason && <small>Changed by {c.override.by}: {c.override.reason}</small>}</p>}
              <ul className="cc-checks">{c.checks.map((k) => <li key={k.key} className={k.met ? "is-met" : undefined}>{k.met ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}<span>{k.label}</span></li>)}</ul>
              <TriagePanel profileId={c.id} triage={c.triage} readiness={c.readiness} assignedToMe={c.assignedTo === member.id} note={c.operatorNote ?? ""} />
            </section>
            <section className="cc-card" aria-labelledby="timeline-heading">
              <h2 id="timeline-heading">Timeline</h2>
              <ol className="cc-timeline">
                {c.timeline.map((e, i) => <li key={`${e.action}-${i}`}><strong>{e.action.replace(/[._]/g, " ")}</strong><span>{e.actorName ?? "System"} · {when(e.at)}</span></li>)}
              </ol>
            </section>
          </aside>
        </div>
      </AdminShell>
    </>
  );
}
