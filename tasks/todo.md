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
