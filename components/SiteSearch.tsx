"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { ArrowRight, CalendarDays, CornerDownLeft, Handshake, Landmark, Loader2, Search, Wrench, X, type LucideIcon } from "lucide-react";

// Header search: a round icon that expands to the left into a search field, suggesting
// pages, tools, funders, articles and more while you type. ⌘K / Ctrl+K or "/" opens it.

type Hit = { kind: string; label: string; title: string; href: string; description: string };

const DEBOUNCE_MS = 120;
const QUICK_LINKS: { title: string; href: string; Icon: LucideIcon }[] = [
  { title: "Events", href: "/events", Icon: CalendarDays },
  { title: "Funding directory", href: "/resources/funding", Icon: Landmark },
  { title: "Founder tools", href: "/resources/tools", Icon: Wrench },
  { title: "Circle Connect", href: "/programs/circle-connect", Icon: Handshake },
];

/** Wraps the parts of `text` that match the typed words in <mark>. Plain text only, never HTML. */
function highlight(text: string, query: string): ReactNode {
  const words = query.trim().split(/\s+/).filter((w) => w.length > 0).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return text;
  const parts = text.split(new RegExp(`(${words.join("|")})`, "gi"));
  return parts.map((p, i) => (i % 2 === 1 ? <mark key={i}>{p}</mark> : p));
}

export default function SiteSearch() {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const cache = useRef(new Map<string, Hit[]>());

  const trimmed = query.trim();
  const listId = `${id}-list`;
  const options = trimmed ? hits.map((h) => h.href) : QUICK_LINKS.map((l) => l.href);

  /** Closes and, when the search had focus, hands it back to the icon so keyboard users stay in place. */
  function close() {
    const hadFocus = root.current?.contains(document.activeElement) ?? false;
    setOpen(false);
    setQuery("");
    setHits([]);
    setActive(-1);
    if (hadFocus) requestAnimationFrame(() => toggle.current?.focus());
  }

  // Open with ⌘K / Ctrl+K, or "/" when not already typing somewhere.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Clicking outside closes it.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (root.current?.contains(e.target as Node)) return;
      setOpen(false);
      setQuery("");
      setHits([]);
      setActive(-1);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Suggestions while typing: debounced, cached, and stale responses are ignored.
  useEffect(() => {
    if (!trimmed) return;
    const cached = cache.current.get(trimmed.toLowerCase());
    const controller = new AbortController();
    const t = setTimeout(async () => {
      if (cached) { setHits(cached); setActive(-1); return; }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { results: Hit[] };
        cache.current.set(trimmed.toLowerCase(), data.results);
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

  function go(href: string) {
    setOpen(false);
    setQuery("");
    setHits([]);
    setActive(-1);
    router.push(href);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!options.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a + step + options.length) % options.length);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && options[active]) go(options[active]);
      else if (trimmed) go(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  }

  const optionId = (i: number) => `${id}-opt-${i}`;

  return (
    <div ref={root} className={`site-search${open ? " is-open" : ""}`}>
      <button
        ref={toggle} type="button" className="site-search-toggle"
        aria-label="Search the site" aria-expanded={open} aria-controls={`${id}-panel`}
        title="Search (⌘K)"
        onClick={() => { setOpen(true); requestAnimationFrame(() => input.current?.focus()); }}
      >
        <Search size={18} aria-hidden="true" />
      </button>

      <div className="site-search-panel" id={`${id}-panel`} hidden={!open}>
        <form role="search" className="site-search-field" onSubmit={(e) => { e.preventDefault(); if (trimmed) go(`/search?q=${encodeURIComponent(trimmed)}`); }}>
          <Search size={17} aria-hidden="true" className="site-search-icon" />
          <input
            ref={input} type="search" value={query} placeholder="Search events, funders, tools…" autoComplete="off" spellCheck={false} maxLength={80}
            role="combobox" aria-label="Search the site" aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? optionId(active) : undefined}
            onChange={(e) => { setQuery(e.target.value); if (!e.target.value.trim()) { setHits([]); setActive(-1); } }}
            onKeyDown={onKeyDown}
          />
          {loading && <Loader2 size={16} aria-hidden="true" className="spin site-search-state" />}
          <kbd className="site-search-kbd" aria-hidden="true">Esc</kbd>
          <button type="button" className="site-search-close" aria-label="Close search" onClick={close}><X size={17} aria-hidden="true" /></button>
        </form>

        <div className="site-search-results">
          {!trimmed ? (
            <>
              <p className="site-search-heading">Popular</p>
              <ul id={listId} role="listbox" aria-label="Popular pages">
                {QUICK_LINKS.map(({ title, href, Icon }, i) => (
                  <li key={href} id={optionId(i)} role="option" aria-selected={active === i}>
                    <Link href={href} onClick={close} className={active === i ? "is-active" : undefined} tabIndex={-1}><Icon size={15} aria-hidden="true" /><span className="site-search-title">{title}</span></Link>
                  </li>
                ))}
              </ul>
            </>
          ) : failed ? (
            <p className="site-search-empty">Search isn&rsquo;t responding right now. Press Enter to try the full results page.</p>
          ) : hits.length === 0 && !loading ? (
            <p className="site-search-empty">No matches for &ldquo;{trimmed}&rdquo;. Try a shorter word, like &ldquo;grant&rdquo; or &ldquo;events&rdquo;.</p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Suggestions">
              {hits.map((h, i) => (
                <li key={`${h.kind}-${h.href}-${h.title}`} id={optionId(i)} role="option" aria-selected={active === i}>
                  <Link href={h.href} onClick={close} className={active === i ? "is-active" : undefined} tabIndex={-1} onMouseEnter={() => setActive(i)}>
                    <span className="site-search-kind">{h.label}</span>
                    <span className="site-search-text"><span className="site-search-title">{highlight(h.title, trimmed)}</span>{h.description && <small>{h.description}</small>}</span>
                    <ArrowRight size={14} aria-hidden="true" className="site-search-go" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {trimmed && (
            <Link className="site-search-all" href={`/search?q=${encodeURIComponent(trimmed)}`} onClick={close}>
              See all results for &ldquo;{trimmed}&rdquo; <CornerDownLeft size={13} aria-hidden="true" />
            </Link>
          )}
          <p className="visually-hidden" aria-live="polite">{trimmed && !loading ? `${hits.length} suggestions` : ""}</p>
        </div>
      </div>
    </div>
  );
}
