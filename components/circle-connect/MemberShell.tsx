import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Database } from "lucide-react";

const TABS = [
  { href: "/member/customer-growth", label: "Overview" },
  { href: "/member/customer-growth/intake", label: "Assessment" },
  { href: "/member/customer-growth/connections", label: "Connections" },
  { href: "/member/customer-growth/preferences", label: "Helping others" },
] as const;

export default function MemberShell({ current, title, intro, children }: { current: (typeof TABS)[number]["href"]; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="page-shell cc-shell">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/member">Member portal</Link><ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">Circle Connect</span>
        </nav>
        <header className="cc-header">
          <span className="eyebrow">CIRCLE CONNECT · PILOT</span>
          <h1>{title}</h1>
          {intro && <p>{intro}</p>}
        </header>
        <nav className="cc-tabs" aria-label="Circle Connect">
          {TABS.map((t) => <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined}>{t.label}</Link>)}
        </nav>
        {children}
      </div>
    </div>
  );
}

/** Shown when the server has no database configured (e.g. a preview deployment). Never fakes data. */
export function CircleConnectUnavailable() {
  return (
    <div className="page-shell cc-shell">
      <div className="container">
        <div className="cc-empty">
          <Database size={26} aria-hidden="true" />
          <h1>Circle Connect isn&rsquo;t available here yet</h1>
          <p>This part of the member portal needs the community database, which isn&rsquo;t connected on this site yet. Nothing you could enter here would be saved.</p>
          <Link href="/programs/circle-connect" className="button button-light">Read about the program</Link>
        </div>
      </div>
    </div>
  );
}
