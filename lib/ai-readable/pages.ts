// Markdown copies of the public pages, built from the same data files the HTML pages render.
// Visibility rules are inherited, not repeated: SITE_EVENTS and SITE_POSTS already drop
// samples outside preview mode, and unlaunched programs are filtered the same way /programs does.
import { SITE_EVENTS } from "../events/site.ts";
import { EVENT_CATEGORIES, type CircleEvent } from "../events/types.ts";
import { istNowKey, splitByPeriod } from "../events/calendar.ts";
import { SITE_POSTS } from "../blog/site.ts";
import { BLOG_CATEGORIES, type BlogBlock, type BlogPost } from "../blog/types.ts";
import { findPost } from "../blog/catalog.ts";
import { FUNDERS, DIRECTORY_LAST_CHECKED } from "../funding/directory.ts";
import { APPLICATION_LABELS, OFFER_LABELS, STAGE_LABELS, TYPE_LABELS, type Funder, type FunderType } from "../funding/types.ts";
import { IDEA_TOOLS } from "../idea-tools/registry.ts";
import { templates } from "../templates.ts";
import { circles, PITCH_READY, STATUS_LABELS } from "../circles.ts";
import { programs, liveMemberFeatures } from "../content.ts";
import { isPreviewMode } from "../preview.ts";
import {
  DPIIT_ELIGIBILITY, DPIIT_LINKS, FUNDING_SCHEMES, GUIDE_LAST_CHECKED, KARNATAKA, NETWORKS, RECOGNITION_BENEFITS, type GuideLink,
} from "../government-support.ts";
import { renderJourneyMarkdown } from "./journey-markdown.ts";
import { bullets, codeBlock, inline, link, numbered, renderDoc } from "./markdown.ts";
import { SITE_NAME, SITE_SUMMARY, SITE_TAGLINE, markdownPath } from "./site.ts";

export interface MarkdownPageInfo {
  /** Site path of the HTML page, e.g. "/events". */
  path: string;
  title: string;
  description: string;
}

/** The fixed pages that have a Markdown copy, in the order llms.txt lists them. */
export const MARKDOWN_PAGES: readonly MarkdownPageInfo[] = [
  { path: "/", title: SITE_NAME, description: "What the community is, who it's for and where to start." },
  { path: "/join", title: "Join the Circle", description: "How joining and free founder verification work." },
  { path: "/events", title: "Events", description: "Announced Circle gatherings in Bengaluru and the recurring formats." },
  { path: "/programs", title: "Founder Programs", description: "Recurring formats such as Circle Breakfast and Founder Hot Seat, and the Pitch Ready program." },
  { path: "/circles", title: "Founder Circles", description: "Sector peer groups and their launch status." },
  { path: "/resources/journey", title: "Founder journey", description: "The seven stages most startups go through, with a practical checklist for each." },
  { path: "/resources/funding", title: "Startup funding directory", description: "Investors, accelerators, incubators and government funds, each checked against the funder's official page." },
  { path: "/resources/tools", title: "Founder tools", description: "Free calculators and AI tools for testing an idea, sizing a market and preparing a raise." },
  { path: "/resources/templates", title: "Founder templates", description: "Plain-text templates for investor updates, intro requests and other founder writing." },
  { path: "/resources/government-support", title: "Government support guide", description: "DPIIT recognition, Startup India schemes and Karnataka programmes, with official links." },
  { path: "/resources/blogs", title: "Founder blogs", description: "Stories and playbooks written by founders in the community." },
];

const FUNDING_PATH = "/resources/funding";
const BLOG_PATH = "/resources/blogs";

// ---------- pieces ----------

function eventLine(e: CircleEvent): string {
  const time = e.end ? `${e.start}–${e.end}` : e.start;
  const parts = [
    `**${inline(e.title)}**`,
    `${EVENT_CATEGORIES[e.category]}`,
    `${e.date}, ${time} IST`,
    inline(e.venue ? `${e.venue}, ${e.area}` : e.area),
  ];
  const sample = e.status === "sample" ? " _(Sample event for layout only. Not a real event.)_" : "";
  const rsvp = e.rsvpUrl ? ` ${link("Register", e.rsvpUrl)}` : " Registration is not open.";
  return `${parts.join(" · ")}. ${inline(e.summary)}${rsvp}${sample}`;
}

function guideList(links: readonly GuideLink[]): string {
  return bullets(links.map((g) => `**${inline(g.title)}**: ${inline(g.body)} ${link(g.linkLabel, g.href)}`));
}

function cheque(f: Funder): string | null {
  return f.cheque?.text ? inline(f.cheque.text) : null;
}

function funderSummaryLine(f: Funder): string {
  const stages = f.stages.map((s) => STAGE_LABELS[s]).join(", ");
  const facts = [TYPE_LABELS[f.type], stages && `Stages: ${stages}`, f.city ?? (f.location === "global" ? "Global" : "India")].filter(Boolean);
  return `${link(f.name, markdownPath(`${FUNDING_PATH}/${f.slug}`))} (${facts.join(" · ")}): ${inline(f.summary)}`;
}

function blogBlock(block: BlogBlock): string {
  switch (block.type) {
    case "p": return inline(block.text);
    case "h2": return `## ${inline(block.text)}`;
    case "ul": return bullets(block.items.map(inline));
    case "ol": return numbered(block.items.map(inline));
    case "quote": return `> ${inline(block.text)}${block.cite ? ` — ${inline(block.cite)}` : ""}`;
    case "callout": return `**${inline(block.title)}**: ${inline(block.text)}`;
  }
}

// ---------- pages ----------

function homePage(): string {
  return renderDoc({
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    summary: SITE_SUMMARY,
    path: "/",
    sections: [
      "## Where to start",
      bullets(MARKDOWN_PAGES.filter((p) => p.path !== "/").map((p) => `${link(p.title, markdownPath(p.path))}: ${inline(p.description)}`)),
      "## How the community works",
      bullets([
        "Joining is free. Sign in with Google and an organizer reviews every new member.",
        "Founder verification is free and reviewed by organizers. It never depends on a paid plan.",
        "Founders are introduced to each other only when both sides accept. Phone numbers and emails are never listed publicly.",
        "Events, photos, quotes and numbers appear on the site only after they are confirmed and approved.",
      ]),
      `Join: ${link("foundercircle.org.in/join", "/join")}`,
    ],
  });
}

function joinPage(): string {
  return renderDoc({
    title: "Join the Circle",
    summary: "Free to join. Built for founders in Bengaluru and beyond.",
    path: "/join",
    sections: [
      "## Steps",
      numbered([
        "Create your account with Google sign-in.",
        "An organizer reviews it. Every new member is looked at by a person.",
        "Founders can be verified by organizers, for free. Verification never depends on a paid plan.",
      ]),
      "## What a free member gets today",
      bullets(liveMemberFeatures.map(inline)),
    ],
  });
}

function eventsPage(now: Date): string {
  const { upcoming, past } = splitByPeriod(SITE_EVENTS, istNowKey(now));
  const formats = programs.filter((p) => p.launch);
  return renderDoc({
    title: "Events",
    summary: "Small, purposeful gatherings where founders meet, solve real problems and help each other move forward. Times are Bengaluru local time (IST).",
    path: "/events",
    sections: [
      "## Upcoming",
      upcoming.length ? bullets(upcoming.map(eventLine)) : "No events are announced right now. Confirmed events are added here with a date, area and registration link.",
      past.length > 0 && "## Past",
      past.length > 0 && bullets(past.map(eventLine)),
      "## Recurring formats",
      bullets(formats.map((p) => `**${inline(p.name)}** (${inline(p.publicFormat ?? p.format)}): ${inline(p.description)}`)),
    ],
  });
}

function programsPage(): string {
  const visible = programs.filter((p) => isPreviewMode || p.launch);
  return renderDoc({
    title: "Founder Programs",
    summary: "Recurring formats run by the Circle, and programs that are still being planned.",
    path: "/programs",
    sections: [
      ...visible.flatMap((p) => [
        `## ${inline(p.name)}`,
        `${inline(p.description)} Format: ${inline(p.publicFormat ?? p.format)}. For: ${inline(p.audience)}.${p.launch ? "" : " _(Proposed, not running yet.)_"}`,
        p.howItRuns && bullets(p.howItRuns.map(inline)),
        p.takeaway && `What you leave with: ${inline(p.takeaway)}`,
      ]),
      `## Pitch Ready (${STATUS_LABELS[PITCH_READY.status]})`,
      "Peer-led preparation for accelerator applications and first rounds.",
      bullets(PITCH_READY.tracks.map((t) => `**${inline(t.title)}**: ${inline(t.body)}`)),
      "Who it's for:",
      bullets(PITCH_READY.forWho.map(inline)),
      "What it isn't:",
      bullets(PITCH_READY.notIncluded.map(inline)),
    ],
  });
}

function circlesPage(): string {
  return renderDoc({
    title: "Founder Circles",
    summary: "Sector peer groups inside the community. Each shows its status; a Circle runs only once it has a host and a first date.",
    path: "/circles",
    sections: circles.flatMap((c) => [
      `## ${inline(c.name)} (${STATUS_LABELS[c.status]})`,
      `For: ${inline(c.forWho)}`,
      bullets(c.talksAbout.map(inline)),
    ]),
  });
}

function fundingPage(): string {
  const byType = new Map<FunderType, Funder[]>();
  for (const f of FUNDERS) byType.set(f.type, [...(byType.get(f.type) ?? []), f]);
  return renderDoc({
    title: "Startup funding directory",
    summary: `${FUNDERS.length} funders for Indian startups. Every entry states only what the funder's own official page says, last checked ${DIRECTORY_LAST_CHECKED}. Always confirm details on the official page before applying.`,
    path: FUNDING_PATH,
    sections: [...byType.entries()].flatMap(([type, list]) => [`## ${TYPE_LABELS[type]}`, bullets(list.map(funderSummaryLine))]),
  });
}

function funderPage(f: Funder): string {
  const facts = [
    `Type: ${TYPE_LABELS[f.type]}`,
    f.offers && `Offers: ${OFFER_LABELS[f.offers]}`,
    f.stages.length > 0 && `Stages: ${f.stages.map((s) => STAGE_LABELS[s]).join(", ")}`,
    f.sectors.length > 0 && `Sectors: ${f.sectors.map(inline).join(", ")}`,
    cheque(f) && `Cheque size: ${cheque(f)}`,
    `Location: ${f.city ? `${inline(f.city)}, ` : ""}${f.location === "global" ? "global" : "India"}`,
    `Applications: ${APPLICATION_LABELS[f.applications]}`,
    f.deadline && `Deadline: ${f.deadline}`,
    f.cohortNote && `Note: ${inline(f.cohortNote)}`,
  ].filter((x): x is string => typeof x === "string");
  return renderDoc({
    title: f.name,
    summary: f.summary,
    path: `${FUNDING_PATH}/${f.slug}`,
    sections: [
      bullets(facts),
      bullets([
        `Website: ${link(f.websiteUrl, f.websiteUrl)}`,
        f.applyUrl ? `Apply: ${link(f.applyUrl, f.applyUrl)}` : "Apply: no public application link.",
        `Source: ${link(f.sourceUrl, f.sourceUrl)}, checked ${f.lastChecked}`,
      ]),
      `Part of the ${link("Founder Circle funding directory", markdownPath(FUNDING_PATH))}.`,
    ],
  });
}

function toolsPage(): string {
  const groups = [...new Set(IDEA_TOOLS.map((t) => t.group))];
  return renderDoc({
    title: "Founder tools",
    summary: "Free tools for founders. Calculators run in the browser and need no account. Tools marked AI or Reddit run on our server and need a free member sign-in.",
    path: "/resources/tools",
    sections: groups.flatMap((g) => [
      `## ${g}`,
      bullets(IDEA_TOOLS.filter((t) => t.group === g).map((t) => {
        const tag = t.needs === "ai" ? " _(AI, sign-in required)_" : t.needs === "reddit" ? " _(Reddit search, sign-in required)_" : "";
        return `${link(t.title, `/resources/tools/${t.slug}`)}${tag}: ${inline(t.intro)}`;
      })),
    ]),
  });
}

function templatesPage(): string {
  return renderDoc({
    title: "Founder templates",
    summary: "Short, practical templates written by the Founder Circle team. Copy and adapt them. Anything that touches law or tax should be confirmed with a professional.",
    path: "/resources/templates",
    sections: templates.flatMap((t) => [`## ${inline(t.title)}`, `Use when: ${inline(t.useWhen)}`, codeBlock(t.body), t.note && `Note: ${inline(t.note)}`]),
  });
}

function governmentPage(): string {
  return renderDoc({
    title: "Government support guide",
    summary: `Official routes to DPIIT recognition, Startup India schemes and Karnataka programmes. Links last checked ${GUIDE_LAST_CHECKED}. Confirm every detail on the official page.`,
    path: "/resources/government-support",
    sections: [
      "## DPIIT recognition: who qualifies",
      bullets(DPIIT_ELIGIBILITY.map((d) => `**${inline(d.label)}**: ${inline(d.text)}`)),
      bullets([
        link("Eligibility details", DPIIT_LINKS.eligibility),
        link("Apply for recognition", DPIIT_LINKS.apply),
        link("Validate a recognition certificate", DPIIT_LINKS.validate),
        link("Regulatory updates", DPIIT_LINKS.updates),
      ]),
      "## Benefits of recognition", guideList(RECOGNITION_BENEFITS),
      "## Funding schemes", guideList(FUNDING_SCHEMES),
      "## Networks and programmes", guideList(NETWORKS),
      "## Karnataka", guideList(KARNATAKA),
    ],
  });
}

function blogIndexPage(): string {
  return renderDoc({
    title: "Founder blogs",
    summary: "Stories and playbooks written by founders, published only after the author approves the final version.",
    path: BLOG_PATH,
    sections: [
      SITE_POSTS.length === 0 ? "No posts are published yet." : bullets(SITE_POSTS.map((p) =>
        `${link(p.title, markdownPath(`${BLOG_PATH}/${p.slug}`))} (${BLOG_CATEGORIES[p.category].label}, ${p.publishedAt}): ${inline(p.summary)}${p.status === "sample" ? " _(Sample layout, not a real post.)_" : ""}`,
      )),
    ],
  });
}

function blogPostPage(post: BlogPost): string {
  return renderDoc({
    title: post.title,
    summary: post.summary,
    path: `${BLOG_PATH}/${post.slug}`,
    sections: [
      `By ${inline(post.author.name)}, ${inline(post.author.role)}. Published ${post.publishedAt}${post.updatedAt ? `, updated ${post.updatedAt}` : ""}. Category: ${BLOG_CATEGORIES[post.category].label}.`,
      post.status === "sample" && "_This is a sample post that shows the layout. It is not a real founder story._",
      ...post.body.map(blogBlock),
    ],
  });
}

// ---------- lookup ----------

const FIXED_BUILDERS: Record<string, (now: Date) => string> = {
  "/": homePage,
  "/join": joinPage,
  "/events": eventsPage,
  "/programs": programsPage,
  "/circles": circlesPage,
  "/resources/funding": fundingPage,
  "/resources/tools": toolsPage,
  "/resources/templates": templatesPage,
  "/resources/government-support": governmentPage,
  "/resources/blogs": blogIndexPage,
};

/** Markdown for a site path ("/events", "/resources/funding/antler-india"), or null when there is no copy. */
export function renderMarkdownPage(pagePath: string, now: Date = new Date()): string | null {
  const path = pagePath === "" || pagePath === "/index" ? "/" : pagePath.replace(/\/+$/, "") || "/";
  const fixed = FIXED_BUILDERS[path];
  if (fixed) return fixed(now);

  const journey = renderJourneyMarkdown(path);
  if (journey) return journey;

  const funder = path.match(/^\/resources\/funding\/([a-z0-9-]+)$/);
  if (funder) {
    const f = FUNDERS.find((x) => x.slug === funder[1]);
    return f ? funderPage(f) : null;
  }
  const post = path.match(/^\/resources\/blogs\/([a-z0-9-]+)$/);
  if (post) {
    const p = findPost(SITE_POSTS, post[1]);
    return p ? blogPostPage(p) : null;
  }
  return null;
}
