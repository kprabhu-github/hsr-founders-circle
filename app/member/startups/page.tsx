import Link from "next/link";
import { ChevronRight, Crown } from "lucide-react";
import AccountBar from "@/components/AccountBar";
import { CircleConnectUnavailable } from "@/components/circle-connect/MemberShell";
import { DirectoryFilterBar, DirectoryTeaser, Pager, StartupCardView } from "@/components/startups/StartupDirectoryViews";
import { requireMember } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { HOUR_MS, RateLimiter } from "@/lib/idea-tools/rate-limit";
import { getMemberAccess } from "@/lib/plans";
import { getFacets, listStartups, PAGE_SIZE, type DirectoryFilters } from "@/lib/startups/directory";
import { pageRange } from "@/lib/startups/display";

export const metadata = { title: "Startup directory", robots: { index: false } };
export const dynamic = "force-dynamic";

// Paging through the whole list quickly looks like scraping; normal browsing stays far below this.
const viewLimiter = new RateLimiter();
const VIEWS_PER_HOUR = 300;

type Search = { q?: string; sector?: string; city?: string; stage?: string; model?: string; year?: string; tag?: string; page?: string };

export default async function StartupDirectoryPage({ searchParams }: { searchParams: Promise<Search> }) {
  const member = await requireMember("/member/startups");
  if (!isDatabaseConfigured()) return <><AccountBar member={member} /><CircleConnectUnavailable /></>;
  const [access, facets, sp] = await Promise.all([getMemberAccess(member.id), getFacets(), searchParams]);
  const f: DirectoryFilters = { ...sp, page: Number(sp.page) || 1 };
  const limited = access.premium && !viewLimiter.take(`sd:${member.id}`, { max: VIEWS_PER_HOUR, windowMs: HOUR_MS }).ok;
  const result = access.premium && !limited ? await listStartups(f) : null;

  return (
    <>
      <AccountBar member={member} />
      <div className="page-shell cc-shell">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/member">Member portal</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">Startup directory</span></nav>
          <header className="cc-header">
            <span className="eyebrow">STARTUP DIRECTORY{access.premium ? ` · ${access.reason === "staff" ? "STAFF ACCESS" : "PREMIUM"}` : ""}</span>
            <h1>Bharat Startups</h1>
            <p>Startups from across Bharat, listed with their founders&rsquo; written consent. Use it to find peers, customers and partners, then reach out thoughtfully. No bulk outreach.</p>
          </header>

          {!access.premium ? <DirectoryTeaser facets={facets} /> : limited ? (
            <div className="cc-empty-inline"><p>You&rsquo;ve viewed a lot of pages in the last hour. Take a short break and try again; this protects founders&rsquo; listings from scraping.</p></div>
          ) : result && (
            <>
              {access.endsAt && <p className="sd-plan-note"><Crown size={14} aria-hidden="true" /> Premium until {new Date(access.endsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>}
              <DirectoryFilterBar facets={facets} f={f} />
              <p className="search-page-count" aria-live="polite">{result.pages > 1
                ? <>Showing <strong>{pageRange(result.page, PAGE_SIZE, result.total).from.toLocaleString("en-IN")}–{pageRange(result.page, PAGE_SIZE, result.total).to.toLocaleString("en-IN")}</strong> of {result.total.toLocaleString("en-IN")} startups</>
                : <>{result.total.toLocaleString("en-IN")} startup{result.total === 1 ? "" : "s"}</>}</p>
              {result.cards.length === 0 ? <div className="cc-empty-inline"><p>No startups match these filters. Try fewer filters or a shorter search.</p></div> : (
                <div className="sd-grid">{result.cards.map((c) => <StartupCardView key={c.slug} c={c} />)}</div>
              )}
              <Pager page={result.page} pages={result.pages} f={f} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
