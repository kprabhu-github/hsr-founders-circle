# Rize-inspired upgrade: BLR Founders

Reference: https://razorpay.com/rize/ (studied 2026-11-09). We borrow the **structure and ideas**, written in our own voice and design (DM Sans, red/white/charcoal, Lucide outline icons, editorial sections). No copied copy, logos or claims.

## What Rize does, and where we already stand

| Rize block | BLR Founders today | Action |
|---|---|---|
| Hero + rotating banner | Hero + EventSlider | Keep |
| Logo strip (member companies) | None | **Add** "Founders building at…", hidden until logos are approved |
| Key stats band (1,750+ founders…) | None | **Add** stats band fed from `lib/community.ts`, hidden until real numbers exist |
| Sector communities (Tech+, D2C+, Xport+) | Not yet | **Add** "Circles": sector peer groups (proposed list, needs leadership OK) |
| Flagship program (Rize for YC: reviews, mock interviews, weekly sessions) | Programs list | **Add** "Pitch Ready": accelerator/investor application prep, peer-led |
| Tools (company type finder, name search, YC reviewer) | None | **Add** `/tools` with client-side tools that need no backend |
| Resources grid (Vault, templates, investor list, doc guide) | Resources hub with 5 sub-pages | **Extend** with a Founder Templates page + Rize-style card grid |
| Testimonials carousel | Testimonials (placeholders) | Keep |
| FAQ accordion | HomeFaq | Extend with Rize-style questions (who can join, fees, contact, how to stay updated) |
| Big footer sitemap + city-wise pages | 3-column footer | **Extend**: Circles, Programs, Tools, Bengaluru neighbourhoods |
| Company registration service | n/a | **Skip** (not our business). Link to the government support guide instead |

## Checklist

- [x] 1. Stats band + logo strip (data-driven, render nothing without approved data)
- [x] 2. Circles: `/circles` page + home teaser + data in `lib/content.ts`
- [x] 3. Pitch Ready program page (`/programs/pitch-ready`) with reviews, mock pitches, weekly sessions, curated reading
- [x] 4. `/tools`: Company Type Finder quiz, Startup India (DPIIT) eligibility checker, runway calculator
- [x] 5. Founder Templates resource page + resources card grid
- [x] 6. FAQ additions
- [x] 7. Header (Tools/Circles in nav) + expanded footer
- [x] 8. Verify: typecheck, lint, tests, build; check 1440/768/390, keyboard, reduced motion

## Decisions needed from leadership
- Which sector Circles to launch (proposed: SaaS & AI, D2C & Consumer, Deeptech & Hardware, Bootstrapped, Women Founders, Services & Agencies)
- Real community numbers and approved member-company logos (until then these sections stay hidden)
- Whether neighbourhood chapters (HSR, Koramangala, Indiranagar, Whitefield…) go in the footer now

## Review (2026-11-09)

Built:
- `lib/founder-tools.ts` (+16 tests): company type finder, DPIIT eligibility check, runway calculator. DPIIT limits now come from one place and the government guide reads them too.
- `/resources/tools`, `/resources/templates` (6 copyable templates), `/circles`, `/programs/pitch-ready`.
- Logo strip (`memberCompanies` in `lib/community.ts`) hidden until approved logos are added; the hero stats already read `communityStats`.
- Circles teaser on the homepage (preview mode only); Pitch Ready card on Programs; Tools/Templates/Pitch Ready cards on the Resources hub; 2 new homepage FAQs.
- Header: Circles in the top nav, Tools and Templates in the Resources menu. Footer: 5-column sitemap (Programs & Circles, Tools & Templates).

Honesty guards: Circles and Pitch Ready carry a "Planned" badge everywhere; tools state they're general guidance and run only in the browser.

Verified: typecheck, tests (38/38), build all pass; lint has no new errors; no horizontal overflow at 375/768/1440; all three tools return correct results in the browser.
Not done: neighbourhood chapters in the footer (needs leadership decision).

---

# Idea-stage calculators (8 tools, 2026-11-09)

Reference: startupideasdb.com/tools (studied 2026-11-09). We rebuild the **purpose** of 8 of its 12 free tools with our own formulas, copy and design. No copied text, scoring weights, layout or branding. AI tools (idea validator, competition analyzer, audience finder) and the Reddit problem finder are deferred: they need server keys, rate limits and terms review.

Principles: pure functions in `lib/idea-tools/*` (no network, no storage), Indian defaults (₹, lakh/crore), every assumption shown and editable, every result labelled as an estimate.

- [x] 1. `lib/idea-tools/` logic + tests: market size, profitability, revenue, MVP cost, launch timeline, idea score, risk, problem-solution fit
- [x] 2. Shared tool UI (reuse ToolPanel/Choice), one component per tool
- [x] 3. Route `/resources/tools/[slug]` with static params + metadata per tool
- [x] 4. `/resources/tools` index: card grid for the 8 new tools; footer + header links
- [x] 5. typecheck, lint, test, build
- [x] 6. Browser check at 1440/768/390, keyboard, results correct

## Review (2026-11-09)

Built: 8 tools at `/resources/tools/<slug>` (idea-score, problem-solution-fit, risk-check, market-size, unit-economics, revenue-projection, mvp-cost, launch-timeline). Logic in `lib/idea-tools/` (+16 tests), UI in `components/idea-tools/`, grouped card grid on `/resources/tools`, footer and hub links updated. `ToolPanel` can now render an `h1`, so each tool page has one heading.

Assumptions shown to users (and worth a founder/advisor review): MVP effort weeks per feature, launch phase lengths, idea-score weights, the 3× LTV:CAC rule of thumb. The MVP tool asks for the founder's own weekly team cost rather than inventing rates.

Verified: typecheck, lint (changed files), tests 54/54, build (8 pages prerendered); unit economics results match tests in the browser; no horizontal overflow at 390px on all 9 pages; no console errors after a fresh load.
Not done: AI tools (idea validator, competition analyzer, audience finder) and Reddit problem finder; manual keyboard pass with a screen reader.

---

# Remaining 4 tools: AI + Reddit (2026-11-09)

Build fully now; API keys added later. Without keys each tool shows a clear "not connected yet" state.

- Idea validator, competition analyzer, audience finder: Claude (`@anthropic-ai/sdk`, `claude-opus-5-5`, structured JSON output via zod, server-side fallback on refusal). Server actions only; key never reaches the browser.
- Reddit problem finder: official Reddit API (app-only OAuth), no scraping. Deterministic pain-point scoring; links back to every thread.
- Members-only (sign-in) to control cost and abuse; per-member daily limit + global hourly cap (in-memory, single server).
- Inputs length-limited and validated; member text is wrapped as data in prompts. AI output labelled as AI-generated and unverified.

- [x] 1. Pure logic + tests: input validation, schemas, prompts, rate limiter, pain scoring
- [x] 2. Server clients (Claude, Reddit) + server actions
- [x] 3. UI on the result card, sign-in and not-connected states
- [x] 4. Registry, env example, PENDING.md
- [x] 5. typecheck, lint, test, build, browser check

## Review (2026-11-09)

Built: `/resources/tools/idea-validator`, `competition-analyzer`, `audience-finder` (Claude, structured output) and `reddit-problem-finder` (official Reddit API + deterministic pain scoring). Server actions in `app/resources/tools/actions.ts`; logic in `lib/idea-tools/ai/`, `lib/idea-tools/reddit/`, `lib/idea-tools/rate-limit.ts` (+10 tests). New "Research the market" group on the tools index with "AI · members" / "Reddit · members" tags.

Verified: typecheck, lint, tests 64/64, build (12 tool pages); no server secrets or API hosts in the client bundle; all four pages show "Coming soon" without keys, no overflow at 390/1440, no console errors.
Not verified (needs keys): a real Claude response and a real Reddit search, and the signed-out state (dev bypass signs you in locally). Do these once keys are added.

---

# Funding directory + closing soon (2026-11-09)

Idea from noranow.in (studied 2026-11-09): a filterable directory of Indian funders with deadlines. We build our own: **no data copied from Nora**. Every entry comes from the funder's own official page, records its source URL and a last-checked date, and states only what that page states ("Not published" otherwise). Free, no paywall.

- [x] 1. Research a verified seed set (VCs with open applications, angel networks, accelerators, government schemes, incubators, corporate programmes) from official pages
- [x] 2. `lib/funding/`: typed data, filters, sorting, closing-soon logic + tests
- [x] 3. `/resources/funding`: closing-soon strip, type tabs, stage/sector/status/location filters, search, card grid (cards on mobile, not a dense table)
- [x] 4. `/resources/funding/[slug]`: funder page with facts, source + last-checked line, apply link, related funders
- [x] 5. Navigation: resources sub-nav, header menu, footer, hub card, investor-readiness and government-guide cross-links
- [x] 6. Extend `check:guide-links` to cover directory URLs
- [x] 7. typecheck, lint, test, build; browser check 390/768/1440

## Review (2026-11-09)

Built `/resources/funding` (closing-soon strip, type tabs, stage/sector/status/location filters, search, filters in the URL) and 24 funder pages at `/resources/funding/<slug>`, revalidated daily so deadlines stay current. Linked from the resources sub-nav, header, footer, hub, investor-readiness page and government guide. `check:guide-links` now covers directory URLs.

Data: 24 entries researched from each funder's own site (no aggregator data). Editorial rules applied: every entry needs a working apply route (dropped 100X.VC, BIRAC BIG, CGSS, Axilor whose apply form is deleted); no inferred facts (Titan stages, Accel offer type, two cities set to unpublished). Karnataka ELEVATE deadline (13 Nov 2026, 5 PM) confirmed on the official page; Accel Atoms 2026 cohort confirmed closed.

Verified: typecheck, lint, tests 73/73, build (57 pages); filters + URL restore, funder page, no overflow at 390, no console errors. Link check 70/72: the two failures are eitbt.karnataka.gov.in (incomplete TLS chain; opens in a browser).
Ongoing: someone must re-check entries monthly; ELEVATE will show "Closed" after 13 Nov.

---

# Phase 1: AI-readable site (2026-11-10, branch `feat/ai-readable`)

Borrowed from the MatchroomOS Discover teardown: make the public site easy for AI assistants and search engines to read, without exposing member data or presenting samples as real.

- [x] `lib/ai-readable/site.ts`: site URL (`NEXT_PUBLIC_SITE_URL`) and the single `SITE_INDEXABLE` launch switch
- [x] `robots.ts` (closed until launch) and `sitemap.ts` (public pages, funders, tools, published posts; never samples)
- [x] `/llms.txt` index of pages, posts and API
- [x] Markdown copies: `/index.md`, `/events.md`, `/programs.md`, `/circles.md`, `/join.md`, funding directory + each funder, tools, templates, government guide, blog + each post (`app/md/[[...path]]`, rewrite in `next.config.ts`)
- [x] Read-only API `/api/public/v1/{events,programs,circles,funders,funders/{slug},articles,search}` + `openapi.json`; zod-validated, `{success,data,error,meta}` envelope, CORS `*`, 5-minute edge cache (errors `no-store`)
- [x] JSON-LD: Organization + WebSite (site search) in the layout, Article on published posts, Event on published events
- [x] Tests (`lib/ai-readable/ai-readable.test.ts`), typecheck, lint, build, smoke-tested on the production server

## Review
- 170/170 tests, typecheck and lint clean, `npm run build` passes.
- Production server check: all endpoints 200, unknown `.md`/API paths 404, bad query 400, robots `Disallow: /`, `X-Robots-Tag: noindex` on copies, sample events hidden.
- Not done: no rate limiting on the public API (static data, edge-cached, same as `/api/search`); `Accept: text/markdown` content negotiation skipped (would need the proxy to run on every route).
- Independent code review: no critical/high issues. Fixed: shorter cache (events and funder deadlines depend on the time), no caching of errors, private pages filtered from API search, robots disallows `/md/` and internal APIs once open.

## Phase 2 + 3: AI matching notes and the site assistant (10 Nov 2026)

Rule: AI drafts and suggests, people approve. No member data to an AI provider unless `AI_MEMBER_DATA_ENABLED=true` (set only after the privacy notice is approved).

- [x] `runStructured` accepts effort / max tokens options (default unchanged)
- [x] Phase 2 `lib/circle-connect/ai-notes.ts`: pick top eligible candidates, pseudonymous prompt (C1..C5, no names/emails/chapters), zod schema, map refs back
- [x] Phase 2 server: `draftMatchNotes` (operator scope via candidatesForCase, audit event, rate limit) + `draftMatchNotesAction`
- [x] Phase 2 UI: "Draft AI notes" on the admin case page; drafts are not stored
- [x] Phase 3 `lib/concierge/`: public corpus from the Markdown copies, BM25 retrieval, prompt + schema, source filtering
- [x] Phase 3 `/ask` page + server action, per-IP and site-wide limits, "Coming soon" without a key
- [x] Tests, typecheck, lint, build, browser check, code review

### Review (Phase 2 + 3)
- 190/190 tests, typecheck, lint, build pass. `/ask` checked at desktop and 390px: "coming soon" without a key; with an invalid key the full path runs and shows the 401 error. No console errors.
- Not checked live: a real Claude answer (no key locally), and the admin case page (needs a real case in the shared database).
- Code review fixes: refund quota only when the API produced nothing; audit before the call; gate checked inside `draftMatchNotes`; bare-domain links, spelled emails and members' names scrubbed; "Same chapter" kept out of the prompt; privacy page rendered per request; links stripped from assistant answers; limiter sweeps expired keys; configurable `CLIENT_IP_HEADER`; double-submit guard; names returned from the action.
