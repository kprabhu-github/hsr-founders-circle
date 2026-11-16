import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight, LockKeyhole } from "lucide-react";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import ResourceSubmissionForm from "@/components/ResourceSubmissionForm";
import { getCurrentMember } from "@/lib/auth/session";
import type { SubmissionKind } from "@/lib/resource-submissions-options";
import Illustration, { type IllustrationName } from "@/components/Illustration";
import SurrealArt, { SURREAL_NAMES, type SurrealName } from "@/components/SurrealArt";

/** Resource pages keep their short art names; each maps onto a surreal ink scene. */
const SURREAL_FOR: Partial<Record<IllustrationName, SurrealName>> = {
  growth: "growth", pitch: "pitch", microphone: "speaker", news: "news", documents: "documents",
  tools: "tools", writing: "writing", conversation: "conversation", gallery: "gallery", circle: "circle",
};

export const RESOURCE_NAV = [
  { href: "/resources", label: "Overview" },
  { href: "/resources/journey", label: "Founder journey" },
  { href: "/resources/funding", label: "Funding directory" },
  { href: "/resources/government-support", label: "Government support" },
  { href: "/resources/tools", label: "Founder tools" },
  { href: "/resources/templates", label: "Templates" },
  { href: "/resources/startup-news", label: "Startup news" },
  { href: "/resources/blogs", label: "Founder blogs" },
  { href: "/resources/investors", label: "Investors" },
  { href: "/mentorship/get-a-mentor", label: "Mentorship" },
  { href: "/resources/speakers", label: "Speakers" },
] as const;

/** Breadcrumb + page heading + resource sub-navigation, shared by every Resources page. */
export function ResourceHero({ current, eyebrow, title, intro, ctaLabel, ctaHref = "#contribute", art }: {
  current: string; eyebrow: string; title: ReactNode; intro: string; ctaLabel?: string; ctaHref?: string; art?: IllustrationName | SurrealName;
}) {
  const label = RESOURCE_NAV.find((n) => n.href === current)?.label ?? "";
  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><ChevronRight size={13} aria-hidden="true" />
        <Link href="/resources">Resources</Link><ChevronRight size={13} aria-hidden="true" />
        <span aria-current="page">{label}</span>
      </nav>
      <div className={`page-heading resource-heading${art ? " has-art" : ""}`}>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{intro}</p>
        {ctaLabel && <a href={ctaHref} className="button button-red">{ctaLabel} <ArrowUpRight size={16} aria-hidden="true" /></a>}
        {art && (() => {
          const scene = (SURREAL_NAMES as readonly string[]).includes(art) ? (art as SurrealName) : SURREAL_FOR[art as IllustrationName];
          return scene ? <SurrealArt name={scene} className="heading-art" /> : <Illustration name={art as IllustrationName} className="heading-art" />;
        })()}
      </div>
      <nav className="resource-subnav" aria-label="Resource pages">
        {RESOURCE_NAV.map((item) => (
          <Link key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined} className={item.href === current ? "active" : ""}>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** "Contribute" section: the working form for members, a sign-in prompt for everyone else. */
export async function ContributeSection({ kind, eyebrow, title, intro, path }: {
  kind: SubmissionKind; eyebrow: string; title: ReactNode; intro: string; path: string;
}) {
  const member = await getCurrentMember();
  return (
    <section className="section-pad page-section tone-paper" id="contribute" aria-labelledby="contribute-heading">
      <div className="container apply-layout">
        <div className="apply-intro">
          <span className="eyebrow">{eyebrow}</span>
          <h2 id="contribute-heading" className="story-split-title">{title}</h2>
          <p>{intro}</p>
        </div>
        {member ? (
          <ResourceSubmissionForm kind={kind} />
        ) : (
          <div className="form-paper mentor-signin">
            <span className="trust-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
            <h3>Sign in to contribute</h3>
            <p className="form-subtitle">Contributions come from Circle members, so organizers know who they&rsquo;re talking to. Joining is free and takes a few seconds.</p>
            <GoogleSignInButton next={`${path}#contribute`} />
          </div>
        )}
      </div>
    </section>
  );
}
