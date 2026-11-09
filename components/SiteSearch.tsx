"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import {
  ArrowRight, BookOpen, CalendarDays, Clock3, CornerDownLeft, FileText, Handshake, Landmark, LayoutGrid, Loader2, Orbit, Repeat, Search,
  Wrench, X, type LucideIcon,
} from "lucide-react";

// Header search. Opening it replaces the menu (the menu fades out and the field fills that space),
// dims the page, and suggests grouped results while you type. ⌘K / Ctrl+K or "/" opens it.

type Hit = { kind: string; label: string; title: string; href: string; description: string };

const DEBOUNCE_MS = 110;
const RECENT_KEY = "blr-founders:recent-searches";
const MAX_RECENT = 5;
const GAP_AFTER_LOGO = 20;

const KIND_ICON: Record<string, LucideIcon> = {
  page: LayoutGrid, tool: Wrench, funder: Landmark, article: BookOpen, event: CalendarDays,
  program: Repeat, template: FileText, scheme: Landmark, circle: Orbit,
};
const GROUP_ORDER = ["page", "tool", "program", "circle", "event", "article", "template", "scheme", "funder"];
const GROUP_TITLE: Record<string, string> = {
  page: "Pages", tool: "Tools", program: "Programs", circle: "Circles", event: "Events", article: "Articles",
  template: "Templates", scheme: "Government schemes", funder: "Funders",
};
const PER_GROUP = 3;

const POPULAR: { title: string; href: string; Icon: LucideIcon; hint: string }[] = [
  { title: "Events", href: "/events", Icon: CalendarDays, hint: "Gatherings and how they work" },
  { title: "Funding directory", href: "/resources/funding", Icon: Landmark, hint: "300+ VCs, angels, accelerators and schemes" },
  { title: "Founder tools", href: "/resources/tools", Icon: Wrench, hint: "Runway, dilution, pitch deck and more" },
  { title: "Circle Connect", href: "/programs/circle-connect", Icon: Handshake, hint: "Find your next customer conversation" },
];

// ------------------------------------------------------------- recent searches (this browser only)

function readRecent(): string {
  try { return window.localStorage.getItem(RECENT_KEY) ?? "[]"; } catch { return "[]"; }
}
function subscribeRecent(cb: () => void) {
  window.addEventListener(RECENT_KEY, cb);
  return () => window.removeEventListener(RECENT_KEY, cb);
}
function writeRecent(list: string[]) {
  try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* storage blocked: recents just won't persist */ }
  window.dispatchEvent(new Event(RECENT_KEY));
}
function parseRecent(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, MAX_RECENT) : [];
  } catch { return []; }
}
function remember(q: string) {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return;
  writeRecent([term, ...parseRecent(readRecent()).filter((x) => x.toLowerCase() !== term.toLowerCase())].slice(0, MAX_RECENT));
}

/** Wraps the parts of `text` that match the typed words in <mark>. Plain text only, never HTML. */
function highlight(text: string, query: string): ReactNode {
  const words = query.trim().split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.join("|")})`, "gi")).map((p, i) => (i % 2 === 1 ? <mark key={i}>{p}</mark> : p));
}

type Option = { key: string; href: string; query?: string };

export default function SiteSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);
  const [panelWidth, setPanelWidth] = useState<number | null>(null);
  const [headerBottom, setHeaderBottom] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const cache = useRef(new Map<string, Hit[]>());
  const recent = parseRecent(useSyncExternalStore(subscribeRecent, readRecent, () => "[]"));

  const trimmed = query.trim();
  const listId = `${id}-list`;

  // Group hits by kind, a few per group, in a fixed order that puts pages and tools first.
  const groups = GROUP_ORDER
    .map((kind) => ({ kind, all: hits.filter((h) => h.kind === kind) }))
    .filter((g) => g.all.length)
    .map((g) => ({ ...g, shown: g.all.slice(0, PER_GROUP) }));
  const options: Option[] = trimmed
    ? groups.flatMap((g) => g.shown.map((h) => ({ key: `${h.kind}:${h.href}:${h.title}`, href: h.href })))
    : [...recent.map((r) => ({ key: `recent:${r}`, href: `/search?q=${encodeURIComponent(r)}`, query: r })), ...POPULAR.map((p) => ({ key: `pop:${p.href}`, href: p.href }))];

  const reset = useCallback(() => {
    setQuery("");
    setHits([]);
    setActive(-1);
    setFailed(false);
  }, []);

  const close = useCallback((returnFocus = true) => {
    onOpenChange(false);
    reset();
    if (returnFocus) requestAnimationFrame(() => toggle.current?.focus());
  }, [onOpenChange, reset]);

  const openSearch = useCallback(() => {
    onOpenChange(true);
    requestAnimationFrame(() => input.current?.focus());
  }, [onOpenChange]);

  // The field spans exactly the menu's space: from just after the logo to the search icon.
  useLayoutEffect(() => {
    if (!open) return;
    function measure() {
      const brand = document.querySelector(".site-header .brand-link")?.getBoundingClientRect();
      const btn = toggle.current?.getBoundingClientRect();
      setPanelWidth(brand && btn ? Math.max(260, btn.right - brand.right - GAP_AFTER_LOGO) : null);
      // The dimmed backdrop starts below the header so the header itself stays crisp.
      setHeaderBottom(Math.max(0, document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0));
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [open]);

  // ⌘K / Ctrl+K anywhere, or "/" when not typing in another field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        openSearch();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch]);

  // Suggestions while typing: debounced, cached, stale responses ignored.
  useEffect(() => {
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    const cached = cache.current.get(key);
    const controller = new AbortController();
    const t = setTimeout(async () => {
      if (cached) { setHits(cached); setActive(-1); return; }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=24`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { results: Hit[] };
        cache.current.set(key, data.results);
        setHits(data.results);
        setFailed(false);
        setActive(-1);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, cached ? 0 : DEBOUNCE_MS);
    return () => { clearTimeout(t); controller.abort(); };
  }, [trimmed]);

  function go(href: string, rememberQuery = trimmed) {
    // Keep searches that found something (or were picked from Recent); dead ends aren't worth repeating.
    if (rememberQuery && (rememberQuery !== trimmed || hits.length > 0)) remember(rememberQuery);
    close(false);
    router.push(href);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!options.length) return;
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const opt = options[active];
      if (opt) go(opt.href, opt.query ?? trimmed);
      else if (trimmed) go(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  }

  const optionId = (key: string) => `${id}-${key.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const isActive = (key: string) => options[active]?.key === key;
  const activeId = options[active] ? optionId(options[active].key) : undefined;

  return (
    <div className={`site-search${open ? " is-open" : ""}`}>
      <button ref={toggle} type="button" className="site-search-toggle" aria-label="Search the site" aria-expanded={open} aria-controls={`${id}-panel`} title="Search (⌘K)" onClick={openSearch}>
        <Search size={18} aria-hidden="true" />
      </button>

      {open && <div className="site-search-backdrop" aria-hidden="true" style={{ top: headerBottom }} onMouseDown={() => close(false)} />}

      <div className="site-search-panel" id={`${id}-panel`} hidden={!open} style={panelWidth ? { width: panelWidth } : undefined}>
        <form role="search" className="site-search-field" onSubmit={(e) => { e.preventDefault(); if (trimmed) go(`/search?q=${encodeURIComponent(trimmed)}`); }}>
          <Search size={18} aria-hidden="true" className="site-search-icon" />
          <input
            ref={input} type="search" value={query} placeholder="Search events, funders, tools, articles…" autoComplete="off" spellCheck={false} maxLength={80}
            role="combobox" aria-label="Search the site" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={activeId}
            onChange={(e) => { setQuery(e.target.value); setActive(-1); if (!e.target.value.trim()) { setHits([]); setFailed(false); } }}
            onKeyDown={onKeyDown}
          />
          {loading && <Loader2 size={16} aria-hidden="true" className="spin site-search-state" />}
          <kbd className="site-search-kbd" aria-hidden="true">Esc</kbd>
          <button type="button" className="site-search-close" aria-label="Close search" onClick={() => close()}><X size={18} aria-hidden="true" /></button>
        </form>

        <div className="site-search-results" id={listId} role="listbox" aria-label={trimmed ? "Suggestions" : "Recent and popular"}>
          {!trimmed ? (
            <>
              {recent.length > 0 && (
                <div className="site-search-group" role="group" aria-labelledby={`${id}-recent`}>
                  <div className="site-search-group-head">
                    <p id={`${id}-recent`}>Recent</p>
                    <button type="button" className="text-button" onClick={() => writeRecent([])}>Clear</button>
                  </div>
                  {recent.map((r) => {
                    const key = `recent:${r}`;
                    return (
                      <Link key={key} id={optionId(key)} role="option" aria-selected={isActive(key)} href={`/search?q=${encodeURIComponent(r)}`} className={`site-search-option${isActive(key) ? " is-active" : ""}`} tabIndex={-1} onClick={(e) => { e.preventDefault(); go(`/search?q=${encodeURIComponent(r)}`, r); }}>
                        <span className="site-search-option-icon"><Clock3 size={15} aria-hidden="true" /></span>
                        <span className="site-search-text"><span className="site-search-title">{r}</span></span>
                        <ArrowRight size={14} aria-hidden="true" className="site-search-go" />
                      </Link>
                    );
                  })}
                </div>
              )}
              <div className="site-search-group" role="group" aria-labelledby={`${id}-popular`}>
                <div className="site-search-group-head"><p id={`${id}-popular`}>Popular</p></div>
                <div className="site-search-popular">
                  {POPULAR.map(({ title, href, Icon, hint }) => {
                    const key = `pop:${href}`;
                    return (
                      <Link key={key} id={optionId(key)} role="option" aria-selected={isActive(key)} href={href} className={`site-search-tile${isActive(key) ? " is-active" : ""}`} tabIndex={-1} onClick={() => close(false)}>
                        <Icon size={18} aria-hidden="true" />
                        <span><strong>{title}</strong><small>{hint}</small></span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          ) : failed ? (
            <p className="site-search-empty">Search isn&rsquo;t responding right now. Press Enter to open the full results page.</p>
          ) : hits.length === 0 && !loading ? (
            <div className="site-search-empty">
              <p>Nothing matches &ldquo;{trimmed}&rdquo;.</p>
              <p className="site-search-try">Try: {["grant", "seed", "events", "pitch deck"].map((s) => <button key={s} type="button" className="site-search-chip" onClick={() => { setQuery(s); input.current?.focus(); }}>{s}</button>)}</p>
            </div>
          ) : (
            groups.map((g) => {
              const Icon = KIND_ICON[g.kind] ?? LayoutGrid;
              return (
                <div key={g.kind} className="site-search-group" role="group" aria-labelledby={`${id}-g-${g.kind}`}>
                  <div className="site-search-group-head">
                    <p id={`${id}-g-${g.kind}`}>{GROUP_TITLE[g.kind] ?? g.kind}</p>
                    {g.all.length > g.shown.length && <Link className="site-search-more" href={`/search?q=${encodeURIComponent(trimmed)}#sg-${g.kind}`} onClick={() => { remember(trimmed); close(false); }} tabIndex={-1}>{g.all.length - g.shown.length}+ more</Link>}
                  </div>
                  {g.shown.map((h) => {
                    const key = `${h.kind}:${h.href}:${h.title}`;
                    return (
                      <Link key={key} id={optionId(key)} role="option" aria-selected={isActive(key)} href={h.href} className={`site-search-option${isActive(key) ? " is-active" : ""}`} tabIndex={-1}
                        onClick={() => { remember(trimmed); close(false); }} onMouseMove={() => { const i = options.findIndex((o) => o.key === key); if (i !== active) setActive(i); }}>
                        <span className="site-search-option-icon"><Icon size={15} aria-hidden="true" /></span>
                        <span className="site-search-text"><span className="site-search-title">{highlight(h.title, trimmed)}</span>{h.description && <small>{h.description}</small>}</span>
                        <ArrowRight size={14} aria-hidden="true" className="site-search-go" />
                      </Link>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="site-search-foot">
          {trimmed ? (
            <Link href={`/search?q=${encodeURIComponent(trimmed)}`} className="site-search-all" onClick={() => { remember(trimmed); close(false); }}>
              See all results for &ldquo;{trimmed}&rdquo; <CornerDownLeft size={13} aria-hidden="true" />
            </Link>
          ) : <span />}
          <span className="site-search-keys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>↵</kbd> to open · <kbd>Esc</kbd> to close</span>
        </div>
        <p className="visually-hidden" aria-live="polite">{trimmed && !loading ? `${hits.length} suggestions` : ""}</p>
      </div>
    </div>
  );
}
