"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogIn, Menu, UserPlus, X, UsersRound } from "lucide-react";
import { useSignedInMember } from "@/components/useSignedInMember";
import HeaderNav from "@/components/HeaderNav";
import SiteSearch from "@/components/SiteSearch";
import FlipLabel from "@/components/FlipLabel";
import { NAV_MENUS, activeItemHref } from "@/components/nav-config";


export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const me = useSignedInMember(pathname);
  const current = activeItemHref(pathname);
  const initial = me.firstName?.charAt(0).toUpperCase() ?? "";
  return <>
    <div className="announcement-bar">
      <div className="container announcement-content"><span><span className="live-dot"/>Bengaluru-born founder community</span><span className="announcement-right"><UsersRound size={13}/> A vision of 10,000 verified and engaged founders across India</span></div>
    </div>
    <header className={`site-header${searching ? " is-searching" : ""}`}><div className="container header-inner">
      <Link href="/" className="brand-link brand-logo" aria-label="Founders Circle homepage" onClick={() => setOpen(false)}><Image src="/brand/founder-circle-logo.png" alt="Founder Circle" width={480} height={160} priority sizes="(max-width: 450px) 108px, 132px" /></Link>
      <HeaderNav pathname={pathname} />
      <div className="header-actions"><SiteSearch open={searching} onOpenChange={(v) => { setSearching(v); if (v) setOpen(false); }} />{me.signedIn?<Link href="/member" className="header-greeting" aria-label={`Hi ${me.firstName}. Open your member portal`}><span className="header-avatar" aria-hidden="true">{initial}</span><span>Hi {me.firstName}</span><ArrowUpRight size={14} aria-hidden="true"/></Link>:<><Link href="/login" className="button button-light header-login flip-host"><FlipLabel><LogIn size={15} aria-hidden="true"/>Log in</FlipLabel></Link><Link href="/join" className="button button-red header-join flip-host"><FlipLabel><span className="join-long">Join the Circle</span><span className="join-short">Join</span><ArrowUpRight size={15} aria-hidden="true"/></FlipLabel></Link></>}<button className="menu-trigger" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X size={23}/>:<Menu size={23}/>}</button></div>
    </div></header>
    {open && <div className="mobile-nav"><nav aria-label="Mobile navigation">
      {NAV_MENUS.map((menu) => (
        <section key={menu.id} className="mobile-nav-group" aria-label={menu.label}>
          <h2>{menu.label}</h2>
          <ul>{menu.groups.flatMap((g) => g.items).map(({ href, label, Icon }) => (
            <li key={href}><Link href={href} onClick={() => setOpen(false)} className={current === href ? "active" : undefined} aria-current={current === href ? "page" : undefined}><Icon size={15} aria-hidden="true" /><span>{label}</span><ArrowUpRight size={14} aria-hidden="true" /></Link></li>
          ))}</ul>
        </section>
      ))}
      <section className="mobile-nav-group" aria-label="Your account">
        <h2>Your account</h2>
        <ul>{me.signedIn ? (
          <li><Link href="/member" onClick={() => setOpen(false)} className={pathname === "/member" ? "active" : undefined}><UsersRound size={15} aria-hidden="true" /><span>My Circle · Hi {me.firstName}</span><ArrowUpRight size={14} aria-hidden="true" /></Link></li>
        ) : (<>
          <li><Link href="/login" onClick={() => setOpen(false)} className={pathname === "/login" ? "active" : undefined}><LogIn size={15} aria-hidden="true" /><span>Log in</span><ArrowUpRight size={14} aria-hidden="true" /></Link></li>
          <li><Link href="/join" onClick={() => setOpen(false)} className={pathname === "/join" ? "active" : undefined}><UserPlus size={15} aria-hidden="true" /><span>Join the Circle</span><ArrowUpRight size={14} aria-hidden="true" /></Link></li>
        </>)}</ul>
      </section>
    </nav></div>}
  </>;
}
