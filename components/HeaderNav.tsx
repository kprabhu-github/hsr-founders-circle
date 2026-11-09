"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import FlipLabel from "./FlipLabel";
import { NAV_MENUS, activeItemHref, isMenuActive, type NavMenu } from "./nav-config";

const HOVER_OPEN_MS = 80;
const HOVER_CLOSE_MS = 180;

type Indicator = { x: number; w: number; visible: boolean };

function MenuPanel({ menu, current, onNavigate, panelRef, onKeyDown }: {
  menu: NavMenu; current: string | null; onNavigate: () => void;
  panelRef: (el: HTMLDivElement | null) => void; onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}) {
  const wide = menu.groups.length > 1;
  return (
    <div ref={panelRef} id={`menu-${menu.id}`} className={`mega-menu${wide ? " is-wide" : ""}`} onKeyDown={onKeyDown}>
      <div className="mega-menu-groups">
        {menu.groups.map((g, gi) => (
          <section key={g.title ?? gi} aria-label={g.title ?? menu.label}>
            {g.title && <h2>{g.title}</h2>}
            <ul>
              {g.items.map(({ href, label, hint, Icon }) => {
                const isCurrent = current === href;
                return (
                  <li key={href}>
                    <Link href={href} className={isCurrent ? "is-current" : undefined} aria-current={isCurrent ? "page" : undefined} onClick={onNavigate}>
                      <span className="mega-icon"><Icon size={18} aria-hidden="true" /></span>
                      <span className="mega-copy"><strong>{label}</strong><small>{hint}</small></span>
                      <ArrowRight size={15} aria-hidden="true" className="mega-arrow" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {menu.footer && (
        <Link href={menu.footer.href} className="mega-footer" onClick={onNavigate}>
          {menu.footer.label} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/** Desktop navigation: topic menus with submenus and one highlight that slides between them. */
export default function HeaderNav({ pathname }: { pathname: string }) {
  const navRef = useRef<HTMLElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const panels = useRef(new Map<string, HTMLDivElement>());
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [indicator, setIndicator] = useState<Indicator>({ x: 0, w: 0, visible: false });
  const [openId, setOpenId] = useState<string | null>(null);
  const current = activeItemHref(pathname);

  const moveTo = useCallback((el: HTMLElement | null) => {
    const nav = navRef.current;
    if (!nav || !el) return setIndicator((s) => ({ ...s, visible: false }));
    const navBox = nav.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    setIndicator({ x: box.left - navBox.left, w: box.width, visible: true });
  }, []);

  const restOnActive = useCallback(() => {
    moveTo(navRef.current?.querySelector<HTMLElement>("[data-nav-active='true']") ?? null);
  }, [moveTo]);

  useLayoutEffect(() => {
    restOnActive();
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(restOnActive);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [pathname, restOnActive]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closing menus in response to a route change
    setOpenId(null);
  }, [pathname]);

  useEffect(() => {
    if (!openId) return;
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      triggers.current.get(openId)?.focus();
      setOpenId(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  useEffect(() => () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); }, []);

  const schedule = (id: string | null) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenId(id), id ? HOVER_OPEN_MS : HOVER_CLOSE_MS);
  };

  const linksIn = (id: string) => [...(panels.current.get(id)?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];

  const focusTrigger = (index: number) => {
    const menu = NAV_MENUS[(index + NAV_MENUS.length) % NAV_MENUS.length];
    triggers.current.get(menu.id)?.focus();
    return menu.id;
  };

  const onTriggerKey = (index: number, id: string) => (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpenId(id);
      requestAnimationFrame(() => linksIn(id)[0]?.focus());
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = focusTrigger(index + (e.key === "ArrowRight" ? 1 : -1));
      if (openId) setOpenId(next);
    }
  };

  const onPanelKey = (index: number, id: string) => (e: KeyboardEvent<HTMLDivElement>) => {
    const links = linksIn(id);
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    const go = (n: number) => { e.preventDefault(); links[(n + links.length) % links.length]?.focus(); };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(links.length - 1);
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = focusTrigger(index + (e.key === "ArrowRight" ? 1 : -1));
      setOpenId(next);
      requestAnimationFrame(() => linksIn(next)[0]?.focus());
    } else if (e.key === "Tab" && !e.shiftKey && i === links.length - 1) {
      setOpenId(null); // tabbing past the last link leaves the menu
    }
  };

  return (
    <nav
      ref={navRef}
      className="desktop-nav"
      aria-label="Primary navigation"
      onPointerLeave={restOnActive}
      onBlur={(e) => { if (!navRef.current?.contains(e.relatedTarget as Node)) { restOnActive(); setOpenId(null); } }}
    >
      <span className="nav-indicator" aria-hidden="true" style={{ transform: `translateX(${indicator.x}px) scaleX(${indicator.w / 100})`, opacity: indicator.visible ? 1 : 0 }} />
      {NAV_MENUS.map((menu, index) => {
        const active = isMenuActive(menu, pathname);
        const open = openId === menu.id;
        return (
          <div key={menu.id} className={`nav-dropdown${open ? " is-open" : ""}`} onPointerEnter={() => schedule(menu.id)} onPointerLeave={() => schedule(null)}>
            <button
              ref={(el) => { if (el) triggers.current.set(menu.id, el); else triggers.current.delete(menu.id); }}
              type="button"
              className={active ? "flip-host active" : "flip-host"}
              data-nav-active={active || undefined}
              aria-expanded={open}
              aria-controls={`menu-${menu.id}`}
              onClick={() => { if (hoverTimer.current) clearTimeout(hoverTimer.current); setOpenId(open ? null : menu.id); }}
              onKeyDown={onTriggerKey(index, menu.id)}
              onPointerEnter={(e) => moveTo(e.currentTarget)}
              onFocus={(e) => moveTo(e.currentTarget)}
            >
              <FlipLabel><menu.Icon size={15} aria-hidden="true" />{menu.label}</FlipLabel>
              <ChevronDown size={13} aria-hidden="true" className="nav-chevron" />
            </button>
            <MenuPanel
              menu={menu}
              current={current}
              onNavigate={() => setOpenId(null)}
              panelRef={(el) => { if (el) panels.current.set(menu.id, el); else panels.current.delete(menu.id); }}
              onKeyDown={onPanelKey(index, menu.id)}
            />
          </div>
        );
      })}
    </nav>
  );
}
