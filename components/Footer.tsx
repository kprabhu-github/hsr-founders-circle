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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/hsr-logo.webp" alt="HSR Founders Circle" />
          <p>Good founders. Better together.</p>
          <span>From Bengaluru, building meaningful founder connections across India.</span>
          {hasContact() && (
            <div className="footer-contact" aria-label="Contact HSR Founders Circle">
              {contact.email && <a href={`mailto:${contact.email}`}><Mail size={16} aria-hidden="true" />{contact.email}</a>}
              {contact.whatsappUrl && <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>}
              {contact.linkedinUrl && <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer"><Linkedin size={16} aria-hidden="true" />LinkedIn</a>}
              {contact.instagramUrl && <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={16} aria-hidden="true" />Instagram</a>}
            </div>
          )}
        </div>
        <div><strong>Explore</strong><Link href="/about">Our story</Link><Link href="/events">Events</Link><Link href="/gallery">Gallery</Link><Link href="/programs">Programs</Link></div>
        <div><strong>Join the Circle</strong><Link href="/join">Become a member</Link><Link href="/founders">Find founders</Link><Link href="/membership">Membership options</Link><Link href="/partners">Partner with us</Link></div>
        <div>
          <strong>Members</strong>
          <Link href="/member">Member portal</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/resources/government-support">Government support guide</Link>
          <Link href="/privacy">Privacy &amp; your data</Link>
          {isPreviewMode && !hasContact() && (
            <span className="footer-legal">Preview: add official contact links in lib/community.ts.</span>
          )}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {year} HSR Founders Circle</span>
        <span>
          {isPreviewMode ? "Preview build · concept imagery and quotes are placeholders" : "Made with care for founders in Bengaluru"}
        </span>
      </div>
    </footer>
  );
}
