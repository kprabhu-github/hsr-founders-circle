// Everything the site search covers, built from the same data the pages render, so results
// never point at content that isn't on the site. Server-side only (the funding directory alone
// is a few hundred kilobytes, which shouldn't ship to every visitor's browser).
import { NAV_MENUS } from "../../components/nav-config.ts";
import { IDEA_TOOLS } from "../idea-tools/registry.ts";
import { FUNDERS } from "../funding/directory.ts";
import { TYPE_LABELS, STAGE_LABELS } from "../funding/types.ts";
import { SITE_POSTS } from "../blog/site.ts";
import { SITE_EVENTS } from "../events/site.ts";
import { EVENT_CATEGORIES, type CircleEvent } from "../events/types.ts";
import { templates } from "../templates.ts";
import { JOURNEY_STAGES } from "../journey/stages.ts";
import { circles } from "../circles.ts";
import { programs } from "../content.ts";
import { isPreviewMode } from "../preview.ts";
import { FUNDING_SCHEMES, KARNATAKA, NETWORKS, RECOGNITION_BENEFITS } from "../government-support.ts";
import { indexEntries, type IndexedEntry, type SearchEntry } from "./rank.ts";

const EXTRA_PAGES: SearchEntry[] = [
  { kind: "page", title: "Home", href: "/", description: "Founder Circle: Bengaluru's founder community.", keywords: "homepage start" },
  { kind: "page", title: "Join the Circle", href: "/join", description: "Apply to join the founder community. Free to join.", keywords: "join apply membership sign up register" },
  { kind: "page", title: "Log in", href: "/login", description: "Sign in to the member portal with Google.", keywords: "login sign in account portal" },
  { kind: "page", title: "Member portal", href: "/member", description: "Your profile, status and member tools.", keywords: "dashboard account profile" },
  { kind: "page", title: "Circle Connect", href: "/programs/circle-connect", description: "Find your next customer conversation: guidance and consent-first introductions.", keywords: "customers sales introductions intro gtm go to market first customers buyers" },
  { kind: "page", title: "Ask Founder Circle", href: "/ask", description: "Ask a question in your own words. Answers come from this site, with links.", keywords: "ask assistant ai chat question help faq" },
  { kind: "page", title: "Privacy", href: "/privacy", description: "How we handle your data.", keywords: "privacy data dpdp consent" },
];

/** Search entries for events; database events link to their own page. */
export function eventEntries(events: readonly CircleEvent[]): SearchEntry[] {
  return events.map((e) => ({
    kind: "event",
    title: e.cancelled ? `${e.title} (cancelled)` : e.title,
    href: e.hasPage ? `/events/${e.slug}` : "/events",
    description: e.summary,
    keywords: `${EVENT_CATEGORIES[e.category]} ${e.area} ${e.date}`,
  }));
}

function build(): IndexedEntry[] {
  const seen = new Set<string>();
  const entries: SearchEntry[] = [];
  const add = (e: SearchEntry) => {
    const key = `${e.kind}:${e.href}:${e.title}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push(e);
  };

  EXTRA_PAGES.forEach(add);
  for (const menu of NAV_MENUS) {
    for (const item of menu.groups.flatMap((g) => g.items)) {
      add({ kind: "page", title: item.label, href: item.href, description: item.hint, keywords: menu.label });
    }
  }
  for (const t of IDEA_TOOLS) {
    add({ kind: "tool", title: t.title, href: `/resources/tools/${t.slug}`, description: t.short, keywords: `${t.group} calculator ${t.needs === "ai" ? "ai" : ""}` });
  }
  for (const f of FUNDERS) {
    add({
      kind: "funder", title: f.name, href: `/resources/funding/${f.slug}`, description: f.summary,
      keywords: [TYPE_LABELS[f.type], ...f.stages.map((s) => STAGE_LABELS[s]), ...f.sectors, f.city ?? "", f.location, f.offers ?? ""].join(" "),
    });
  }
  for (const p of SITE_POSTS) {
    add({ kind: "article", title: p.title, href: `/resources/blogs/${p.slug}`, description: p.summary, keywords: `${p.tags.join(" ")} ${p.category} blog` });
  }
  eventEntries(SITE_EVENTS).forEach(add);
  // Same rule as /programs: unlaunched programs only appear in preview mode.
  for (const p of programs.filter((x) => isPreviewMode || x.launch)) {
    add({ kind: "program", title: p.name, href: `/programs#${p.slug}`, description: p.description, keywords: `${p.category} ${p.format}` });
  }
  for (const c of circles) {
    add({ kind: "circle", title: c.name, href: "/circles", description: c.forWho, keywords: c.talksAbout.join(" ") });
  }
  for (const s of JOURNEY_STAGES) {
    add({ kind: "page", title: `Founder journey: ${s.label}`, href: `/resources/journey/${s.slug}`, description: s.summary, keywords: `stage checklist journey roadmap next step ${s.checklist.map((i) => i.title).join(" ")}` });
  }
  for (const t of templates) {
    add({ kind: "template", title: t.title, href: `/resources/templates#${t.slug}`, description: t.useWhen, keywords: "template draft copy" });
  }
  for (const s of [...FUNDING_SCHEMES, ...RECOGNITION_BENEFITS, ...NETWORKS, ...KARNATAKA]) {
    add({ kind: "scheme", title: s.title, href: "/resources/government-support", description: s.body ?? "", keywords: "government scheme startup india dpiit karnataka" });
  }
  return indexEntries(entries);
}

let cached: IndexedEntry[] | null = null;

/** Built once per server process; the content is static between deploys. */
export function getSearchIndex(): IndexedEntry[] {
  cached ??= build();
  return cached;
}
