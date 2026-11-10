import Image from "next/image";
import Link from "next/link";
import { Instagram, Linkedin, Mail, MessageCircle } from "lucide-react";
import { contact, hasContact } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Image className="footer-logo" src="/brand/founder-circle-logo.png" alt="Founder Circle" width={480} height={160} sizes="168px" />
          <p>Good founders. Better together.</p>
          <span>From Bengaluru, building meaningful founder connections across India.</span>
          {hasContact() && (
            <div className="footer-contact" aria-label="Contact Founder Circle">
              {contact.email && <a href={`mailto:${contact.email}`}><Mail size={16} aria-hidden="true" />{contact.email}</a>}
              {contact.whatsappUrl && <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>}
              {contact.linkedinUrl && <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer"><Linkedin size={16} aria-hidden="true" />LinkedIn</a>}
              {contact.instagramUrl && <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={16} aria-hidden="true" />Instagram</a>}
            </div>
          )}
        </div>
        <div><strong>Explore</strong><Link href="/about">Our story</Link><Link href="/events">Events</Link><Link href="/gallery">Gallery</Link><Link href="/founders">Find founders</Link><Link href="/partners">Partner with us</Link></div>
        <div>
          <strong>Programs &amp; Circles</strong>
          <Link href="/programs#circle-breakfast">Circle Breakfast</Link>
          <Link href="/programs#founder-hot-seat">Founder Hot Seat</Link>
          <Link href="/programs#founders-after-hours">Founders After Hours</Link>
          <Link href="/programs/pitch-ready">Pitch Ready <span className="footer-tag">Planned</span></Link>
          <Link href="/circles">Founder Circles <span className="footer-tag">Planned</span></Link>
        </div>
        <div>
          <strong>Tools &amp; Templates</strong>
          <Link href="/resources/funding">Funding directory</Link>
          <Link href="/resources/tools/idea-score">Idea scorecard</Link>
          <Link href="/resources/tools/unit-economics">Unit economics calculator</Link>
          <Link href="/resources/tools#company-type">Company type finder</Link>
          <Link href="/resources/tools#dpiit">DPIIT eligibility check</Link>
          <Link href="/resources/tools#runway">Runway calculator</Link>
          <Link href="/resources/templates">Founder templates</Link>
          <Link href="/resources/government-support">Government support guide</Link>
        </div>
        <div><strong>Join the Circle</strong><Link href="/join">Become a member</Link><Link href="/membership">Membership options</Link><Link href="/login">Sign in</Link></div>
        <div>
          <strong>Members</strong>
          <Link href="/member">Member portal</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/mentorship/get-a-mentor">Get a mentor</Link>
          <Link href="/mentorship/become-a-mentor">Become a mentor</Link>
          <Link href="/privacy">Privacy &amp; your data</Link>
          {isPreviewMode && !hasContact() && (
            <span className="footer-legal">Preview: add official contact links in lib/community.ts.</span>
          )}
        </div>
      </div>
      <div className="container footer-wordmark" aria-hidden="true"><span>FOUNDER CIRCLE</span></div>
      <div className="container footer-bottom">
        <span>© {year} Founder Circle</span>
        <span>
          {isPreviewMode ? "Preview build · concept imagery and quotes are placeholders" : "Made with care for founders in Bengaluru"}
        </span>
      </div>
    </footer>
  );
}
