import Link from "next/link";
import AccountBar from "@/components/AccountBar";
import AdminShell, { NotAnOperator } from "@/components/circle-connect/AdminShell";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getOperatorScope } from "@/lib/circle-connect/access";
import { getKpis, listQueue, PAGE_SIZE, TRIAGE } from "@/lib/circle-connect/admin";
import { BUSINESS_MODELS, READINESS_LABEL } from "@/lib/circle-connect/assessment";
import { expireOverdue } from "@/lib/circle-connect/intros";

export const metadata = { title: "Circle Connect queue" };
export const dynamic = "force-dynamic";

const TRIAGE_LABEL: Record<(typeof TRIAGE)[number], string> = { new: "New", needs_info: "Needs info", qualified: "Qualified", referred: "Referred", closed: "Closed" };
const pct = (a: number, b: number) => (b === 0 ? "—" : `${Math.round((a / b) * 100)}%`);
const date = (d: Date | null) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—");
const ageDays = (d: Date | null) => (d ? Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000) : null);

type Search = { q?: string; readiness?: string; triage?: string; model?: string; assigned?: string; page?: string };

export default async function CircleConnectQueue({ searchParams }: { searchParams: Promise<Search> }) {
  const member = await requireMember("/admin/customer-growth");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const scope = await getOperatorScope(member.id);
  if (!scope) return <><AccountBar member={member} /><NotAnOperator /></>;

  const sp = await searchParams;
  await expireOverdue();
  const filters = { q: sp.q, readiness: sp.readiness, triage: sp.triage, model: sp.model, assigned: (sp.assigned === "me" || sp.assigned === "none" ? sp.assigned : "") as "me" | "none" | "", page: Number(sp.page) || 1 };
  const [kpis, queue] = await Promise.all([getKpis(scope), listQueue(scope, filters)]);
  const pages = Math.max(1, Math.ceil(queue.total / PAGE_SIZE));
  const pageHref = (p: number) => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v)), page: String(p) }).toString()}`;

  const tiles: { label: string; value: string | number; hint: string }[] = [
    { label: "Active cases", value: kpis.activeCases, hint: "Submitted, not closed" },
    { label: "Waiting for triage", value: kpis.pendingTriage, hint: "Triage status \"new\"" },
    { label: "Ready for introductions", value: kpis.introReady, hint: "Readiness: introduction-ready" },
    { label: "Waiting on recipients", value: kpis.awaitingRecipient, hint: "Invited, no decision yet" },
    { label: "Acceptance rate", value: pct(kpis.acceptanceRate.accepted, kpis.acceptanceRate.decided), hint: `${kpis.acceptanceRate.accepted} accepted of ${kpis.acceptanceRate.decided} decided (expired not counted)` },
    { label: "Conversations held", value: kpis.completedConversations, hint: "Marked done, or a party said they spoke" },
    { label: "Follow-ups due", value: kpis.followUpsDue, hint: "Introduced 7+ days ago, no update" },
    { label: "Feedback completion", value: pct(kpis.feedbackCompletion.withFeedback, kpis.feedbackCompletion.introduced), hint: `${kpis.feedbackCompletion.withFeedback} of ${kpis.feedbackCompletion.introduced} introductions` },
    { label: "Assessment completion", value: pct(kpis.assessments.submitted, kpis.assessments.started), hint: `${kpis.assessments.submitted} submitted of ${kpis.assessments.started} started` },
  ];

  return (
    <>
      <AccountBar member={member} />
      <AdminShell crumbs={[{ label: "Circle Connect" }]} title="Customer growth queue" intro={<>{scope.global ? "All chapters." : "Your chapters only."} Rankings are suggestions for you to review, never permission to contact anyone. Pilot targets are 2 working days to triage and 5 to reply.</>}>
        <section aria-labelledby="kpi-heading" className="cc-section">
          <h2 id="kpi-heading" className="visually-hidden">Key numbers</h2>
          <dl className="cc-kpis">
            {tiles.map((t) => <div key={t.label}><dt>{t.label}</dt><dd><strong>{t.value}</strong><small>{t.hint}</small></dd></div>)}
          </dl>
          <p className="cc-note">Small numbers during the pilot: read rates alongside their counts. Registrations alone never count as an outcome.</p>
        </section>

        <form className="cc-filters" method="get" role="search" aria-label="Filter cases">
          <label>Search<input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Name or offering" /></label>
          <label>Readiness<select name="readiness" defaultValue={sp.readiness ?? ""}><option value="">Any</option>{Object.entries(READINESS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label>Triage<select name="triage" defaultValue={sp.triage ?? ""}><option value="">Open (not closed)</option>{TRIAGE.map((t) => <option key={t} value={t}>{TRIAGE_LABEL[t]}</option>)}</select></label>
          <label>Model<select name="model" defaultValue={sp.model ?? ""}><option value="">Any</option>{BUSINESS_MODELS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}</select></label>
          <label>Owner<select name="assigned" defaultValue={sp.assigned ?? ""}><option value="">Anyone</option><option value="me">Me</option><option value="none">Unassigned</option></select></label>
          <button type="submit" className="button button-light">Apply</button>
        </form>

        <div className="tool-table-wrap">
          <table className="cc-table">
            <caption className="visually-hidden">Customer growth cases, oldest first within each triage status</caption>
            <thead><tr><th scope="col">Founder</th><th scope="col">Offering</th><th scope="col">Stage</th><th scope="col">Readiness</th><th scope="col">Triage</th><th scope="col">Owner</th><th scope="col">Submitted</th><th scope="col">Open requests</th></tr></thead>
            <tbody>
              {queue.rows.length === 0 ? <tr><td colSpan={8} className="cc-table-empty">No cases match. When founders submit the assessment, they&rsquo;ll appear here.</td></tr> : queue.rows.map((r) => {
                const age = ageDays(r.submittedAt);
                return (
                  <tr key={r.id}>
                    <th scope="row"><Link href={`/admin/customer-growth/requests/${r.id}`}>{r.memberName}</Link>{r.status === "needs_update" && <small className="cc-flag">Editing</small>}</th>
                    <td className="cc-cell-text">{r.offering}<small>{r.model}</small></td>
                    <td>{r.stage}</td>
                    <td>{r.readiness ? <span className={`cc-readiness is-${r.readiness}`}>{READINESS_LABEL[r.readiness]}</span> : "—"}</td>
                    <td>{TRIAGE_LABEL[r.triage]}{r.triage === "new" && age !== null && age >= 2 && <small className="cc-flag is-late">{age} days</small>}</td>
                    <td>{r.assignedName ?? "—"}</td>
                    <td>{date(r.submittedAt)}</td>
                    <td>{r.openIntros}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <nav className="cc-pager" aria-label="Pages">
            {queue.page > 1 && <Link href={pageHref(queue.page - 1)}>Previous</Link>}
            <span>Page {queue.page} of {pages} · {queue.total} cases</span>
            {queue.page < pages && <Link href={pageHref(queue.page + 1)}>Next</Link>}
          </nav>
        )}
      </AdminShell>
    </>
  );
}
