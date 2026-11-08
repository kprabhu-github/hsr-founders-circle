import Link from "next/link";
import { ArrowUpRight, Instagram, Linkedin, Mail } from "lucide-react";
export default function Footer(){
  return <footer className="site-footer">
    <div className="container footer-top">
      <div className="footer-brand"><img src="/assets/hsr-logo.webp" alt="HSR Founders Circle"/><p>Good founders. Better together.</p><span>From Bengaluru, building meaningful founder connections across India.</span></div>
      <div><strong>Explore</strong><Link href="/about">Our story</Link><Link href="/events">Events</Link><Link href="/gallery">Gallery</Link><Link href="/programs">Programs</Link></div>
      <div><strong>Join the Circle</strong><Link href="/join">Become a member</Link><Link href="/founders">Find founders</Link><Link href="/membership">Membership options</Link><Link href="/partners">Partner with us</Link></div>
      <div><strong>Member services</strong><Link href="/member">Member portal</Link><Link href="/admin">Admin preview</Link><Link href="/resources">Resources</Link><span className="footer-legal">Official contact and social media links to be added after verification.</span></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} HSR Founders Circle · UI prototype</span><span>Concept imagery and quotes are placeholders · <Link href="/about">About</Link> <ArrowUpRight size={12}/></span></div>
  </footer>
}
