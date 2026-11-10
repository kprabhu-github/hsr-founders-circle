import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, ShieldAlert } from "lucide-react";

export default function AdminShell({ crumbs, title, intro, eyebrow = "CIRCLE CONNECT · OPERATIONS", children }: { crumbs: { href?: string; label: string }[]; title: string; intro?: ReactNode; eyebrow?: string; children: ReactNode }) {
  return (
    <div className="page-shell cc-shell cc-admin">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/admin">Admin</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="cc-crumb"><ChevronRight size={13} aria-hidden="true" />{c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</span>
          ))}
        </nav>
        <header className="cc-header">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {intro && <p>{intro}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}

export function NotAnOperator() {
  return (
    <div className="page-shell cc-shell">
      <div className="container">
        <div className="cc-empty">
          <ShieldAlert size={26} aria-hidden="true" />
          <h1>Circle Connect operators only</h1>
          <p>This needs the Super Admin, Circle Connect Program Lead or Matchmaker role. Ask a Super Admin if you should have access.</p>
          <Link href="/member" className="button button-light">Back to the member portal</Link>
        </div>
      </div>
    </div>
  );
}
