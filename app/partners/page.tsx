import Link from "next/link";
import { ArrowUpRight, Building2, Handshake, Mail, Megaphone, ShieldCheck } from "lucide-react";
import PartnersPreview from "@/components/PartnersPreview";
import { contact } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "Partner with the Circle" };

const OPTIONS = [
  { Icon: Megaphone, title: "Event sponsorship", desc: "Support valuable founder gatherings with agreed branding and deliverables." },
  { Icon: Handshake, title: "Ecosystem partnership", desc: "Offer approved, relevant benefits and practical services to community members." },
  { Icon: Building2, title: "Venue & knowledge partner", desc: "Host curated conversations, workshops and expert sessions." },
];

export default function PartnersPage() {
  if (isPreviewMode) return <PartnersPreview />;
  const mailto = contact.email
    ? `mailto:${contact.email}?subject=${encodeURIComponent("Partnership with HSR Founders Circle")}`
    : null;
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">PARTNERSHIPS & SPONSORSHIP</span>
          <h1>Partner with <span>purpose.</span></h1>
          <p>Support experiences, learning and shared opportunities that deliver genuine value to the founder community.</p>
        </div>
        <div className="values-grid">
          {OPTIONS.map(({ Icon, title, desc }) => (
            <article key={title}><Icon size={27} aria-hidden="true" /><h3>{title}</h3><p>{desc}</p></article>
          ))}
        </div>
        <div className="partner-form-row">
          <div>
            <span className="eyebrow">WORK WITH THE CIRCLE</span>
            <h2>Let&rsquo;s create something useful for founders.</h2>
            <p>Sponsor access is scoped to agreed activities. Member contact details are never shared with sponsors or advertisers.</p>
            <div className="notice-box"><ShieldCheck size={19} aria-hidden="true" /> We say no to partnerships that would spam members or sell their data.</div>
          </div>
          <div className="form-paper partner-contact">
            <h3>Start a conversation</h3>
            <p className="form-subtitle">Tell us who you are, what you&rsquo;d like to offer founders, and the kind of partnership you have in mind.</p>
            {mailto ? (
              <a href={mailto} className="button button-red"><Mail size={16} aria-hidden="true" /> Email {contact.email}</a>
            ) : (
              <>
                <p className="form-subtitle">The best way in today is through a Circle organizer — join the community and mention you&rsquo;re interested in partnering.</p>
                <Link href="/join" className="button button-red">Join the Circle <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
