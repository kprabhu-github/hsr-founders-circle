import Link from "next/link";
import AccountBar from "@/components/AccountBar";
import AdminShell from "@/components/circle-connect/AdminShell";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { GrantPremiumForm, RequestActions, RevokeButton, VisibilityForm } from "@/components/startups/AdminStartupControls";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { listPremiumPlans } from "@/lib/plans";
import { getFacets, listChangeRequests, listImportBatches } from "@/lib/startups/directory";

export const metadata = { title: "Startup directory admin" };
export const dynamic = "force-dynamic";

const day = (d: Date | null) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No end date");

export default async function StartupAdminPage() {
  const member = await requireMember("/admin/startups");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  if (!member.isSuperAdmin) {
    return <><AccountBar member={member} /><AdminShell crumbs={[{ label: "Startup directory" }]} title="Super Admins only"><p>Ask a Super Admin for access. <Link href="/member" className="inline-link">Back to the member portal</Link></p></AdminShell></>;
  }
  const [plans, requests, batches, facets] = await Promise.all([listPremiumPlans(), listChangeRequests(), listImportBatches(), getFacets()]);
  const open = requests.filter((r) => r.status === "open");

  return (
    <>
      <AccountBar member={member} />
      <AdminShell crumbs={[{ label: "Startup directory" }]} title="Startup directory and Premium" intro={<>{facets.total.toLocaleString("en-IN")} startups listed. <Link href="/member/startups" className="inline-link">Open the directory</Link></>}>
        <section className="cc-section" aria-labelledby="premium-h">
          <h2 id="premium-h">Premium members</h2>
          <p className="cc-note">Premium unlocks the directory. It never verifies a founder or grants admin rights. Payments aren&rsquo;t connected yet, so grant it by hand.</p>
          <GrantPremiumForm />
          <div className="tool-table-wrap">
            <table className="cc-table">
              <caption className="visually-hidden">Members with Premium</caption>
              <thead><tr><th scope="col">Member</th><th scope="col">Email</th><th scope="col">Until</th><th scope="col">Granted by</th><th scope="col">Note</th><th scope="col"><span className="visually-hidden">Action</span></th></tr></thead>
              <tbody>
                {plans.length === 0 ? <tr><td colSpan={6} className="cc-table-empty">No Premium members yet.</td></tr> : plans.map((p) => (
                  <tr key={p.id} className={p.active ? undefined : "is-muted"}>
                    <th scope="row">{p.name}{!p.active && <small className="cc-flag">Expired</small>}</th><td>{p.email}</td><td>{day(p.endsAt)}</td><td>{p.grantedBy ?? "—"}</td><td>{p.note || "—"}</td>
                    <td><RevokeButton planId={p.id} name={p.name} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cc-section" aria-labelledby="req-h">
          <h2 id="req-h">Correction and removal requests {open.length > 0 && <span className="cc-flag is-late">{open.length} open</span>}</h2>
          {requests.length === 0 ? <p className="cc-note">None yet. Members can ask from any startup profile.</p> : (
            <div className="cc-list">
              {requests.map((r) => (
                <article key={r.id} className="cc-item">
                  <div className="cc-item-head"><span className="cc-purpose">{r.kind === "remove" ? "Remove" : "Correct"} · {r.startupName}</span><span className={`cc-status is-${r.status === "open" ? "awaiting_recipient" : "closed"}`}>{r.status}</span></div>
                  <p>{r.note || <em>No note</em>}</p>
                  <p className="cc-note">From {r.memberName} ({r.memberEmail}) · {day(r.createdAt)} · listing is {r.startupStatus} · <Link href={`/member/startups/${r.slug}`} className="inline-link">view</Link></p>
                  {r.status === "open" && <RequestActions id={r.id} slug={r.slug} kind={r.kind} />}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="cc-section" aria-labelledby="vis-h">
          <h2 id="vis-h">Hide or restore a listing</h2>
          <VisibilityForm />
        </section>

        <section className="cc-section" aria-labelledby="imp-h">
          <h2 id="imp-h">Imports</h2>
          <p className="cc-note">Run with <code>npm run db:import-startups -- --consent &quot;…&quot; &lt;files&gt;</code>. Emails, phone numbers, gender, revenue, burn, valuation and pitch decks are never imported.</p>
          <div className="tool-table-wrap">
            <table className="cc-table">
              <caption className="visually-hidden">Import batches</caption>
              <thead><tr><th scope="col">Source</th><th scope="col">File</th><th scope="col">Rows</th><th scope="col">New</th><th scope="col">Updated</th><th scope="col">Skipped</th><th scope="col">Consent basis</th><th scope="col">When</th></tr></thead>
              <tbody>
                {batches.length === 0 ? <tr><td colSpan={8} className="cc-table-empty">No imports yet.</td></tr> : batches.map((b) => (
                  <tr key={b.id}><th scope="row">{b.sourceLabel}</th><td className="cc-cell-text">{b.fileName}</td><td>{b.rowsRead}</td><td>{b.created}</td><td>{b.updated}</td><td>{b.skipped}</td><td className="cc-cell-text">{b.consentBasis}</td><td>{day(b.createdAt)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </AdminShell>
    </>
  );
}
