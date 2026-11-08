"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X, UsersRound } from "lucide-react";
import { useSignedInMember } from "@/components/useSignedInMember";

const pages = [
  { href: "/", label: "Home" },
  { href: "/about", label: "The Circle" },
  { href: "/events", label: "Events" },
  { href: "/founders", label: "Founders" },
  { href: "/programs", label: "Programs" },
  { href: "/circles", label: "Circles" },
  { href: "/gallery", label: "Gallery" },
  { href: "/membership", label: "Membership" },
  { href: "/partners", label: "Partners" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const me = useSignedInMember(pathname);
  const initial = me.firstName?.charAt(0).toUpperCase() ?? "";
  return <>
    <div className="announcement-bar">
      <div className="container announcement-content"><span><span className="live-dot"/>Bengaluru-born founder community</span><span className="announcement-right"><UsersRound size={13}/> A vision of 10,000 verified and engaged founders across India</span></div>
    </div>
    <header className="site-header"><div className="container header-inner">
      <Link href="/" className="brand-link brand-wordmark" aria-label="BLR Founders homepage" onClick={() => setOpen(false)}><span className="brand-accent">BLR</span> Founders</Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {pages.map(p => <Link key={p.href} href={p.href} className={pathname === p.href ? "active" : ""}>{p.label}</Link>)}
        <div className="nav-dropdown"><button aria-expanded={resourcesOpen} aria-controls="header-resources" onClick={() => setResourcesOpen(v => !v)}>Resources <ChevronDown size={13}/></button>{resourcesOpen && <div className="dropdown-panel" id="header-resources"><Link href="/resources" onClick={()=>setResourcesOpen(false)}>Resources hub</Link><Link href="/resources/funding" onClick={()=>setResourcesOpen(false)}>Funding directory</Link><Link href="/resources/government-support" onClick={()=>setResourcesOpen(false)}>Government support guide</Link><Link href="/resources/tools" onClick={()=>setResourcesOpen(false)}>Founder tools</Link><Link href="/resources/templates" onClick={()=>setResourcesOpen(false)}>Founder templates</Link><Link href="/resources/startup-news" onClick={()=>setResourcesOpen(false)}>Startup news</Link><Link href="/resources/blogs" onClick={()=>setResourcesOpen(false)}>Founder blogs</Link><Link href="/resources/investors" onClick={()=>setResourcesOpen(false)}>Investor readiness</Link><Link href="/resources/speakers" onClick={()=>setResourcesOpen(false)}>Speakers</Link><Link href="/mentorship/get-a-mentor" onClick={()=>setResourcesOpen(false)}>Get a mentor</Link><Link href="/mentorship/become-a-mentor" onClick={()=>setResourcesOpen(false)}>Become a mentor</Link></div>}</div>
      </nav>
      <div className="header-actions">{me.signedIn?<Link href="/member" className="header-greeting" aria-label={`Hi ${me.firstName}. Open your member portal`}><span className="header-avatar" aria-hidden="true">{initial}</span><span>Hi {me.firstName}</span><ArrowUpRight size={14} aria-hidden="true"/></Link>:<><Link href="/login" className="header-signin">Sign in <ArrowUpRight size={14}/></Link><Link href="/join" className="button button-red header-join">Join the Circle <ArrowUpRight size={15}/></Link></>}<button className="menu-trigger" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X size={23}/>:<Menu size={23}/>}</button></div>
    </div></header>
    {open && <div className="mobile-nav"><nav aria-label="Mobile navigation">{[...pages,{href:"/resources",label:"Resources"},{href:"/mentorship/get-a-mentor",label:"Mentorship"},{href:"/member",label:me.signedIn?`My Circle · Hi ${me.firstName}`:"Member portal"}].map(p=><Link key={p.href} href={p.href} onClick={()=>setOpen(false)} className={pathname===p.href?"active":""}>{p.label}<ArrowUpRight size={14}/></Link>)}</nav></div>}
  </>;
}
