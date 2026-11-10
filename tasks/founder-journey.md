# Founder Journey: plan (11 Nov 2026)

**Goal:** most startups go through the same steps. Organise what Founder Circle already has (resources, templates, tools, blog, funding directory, events, mentorship) around those steps. Then a founder always knows what to do next and who has done it before them.

**Status:** Phase 1 built on branch `feat/founder-journey` (11 Nov 2026), not merged or deployed. Phase 2 not started.

---

## The stages (proposed)

| # | Slug | Label | "You're here if…" |
|---|---|---|---|
| 1 | `idea` | Exploring an idea | You have a problem in mind but haven't spoken to many customers yet |
| 2 | `validation` | Testing with customers | You're running interviews, pilots or a first version to see if people want it |
| 3 | `setup` | Setting up the company | You're choosing a structure, incorporating, opening a bank account, registering for GST or DPIIT |
| 4 | `first-customers` | Winning first customers | You're turning interest into paying customers and repeatable sales |
| 5 | `team` | Building the team | You're finding a co-founder, first hires, ESOPs |
| 6 | `fundraising` | Raising money | You're preparing to raise, or raising, from angels, VCs, grants or programmes |
| 7 | `scaling` | Growing up | Revenue is repeating and the work is now about systems, managers and new markets |

- Founders **pick** their stage themselves. Nothing is scored or verified, and it's fine to go back or skip a stage. The setup stage often happens alongside others.
- Don't confuse this with `lib/funding/types.ts` `Stage` (funding round: idea / pre-seed / seed …). That stays as it is. The `fundraising` journey stage links to the funding directory filtered to pre-seed and seed.

## Phase 1: Journey pages (static, no database). Done 11 Nov 2026

- [x] `lib/journey/stages.ts`: `JourneyStage` type, `JOURNEY_STAGES` (label, one-line description, "you're here if", 2–3 questions to answer before moving on), and a **checklist** per stage.
  - Each checklist item has `id`, `title`, `why` (one line) and `links[]` pointing to content **we already have**: a template slug (`lib/templates.ts`), a tool slug (`/resources/tools/[slug]`), a section of the government-support guide, a blog post, a funding filter, mentorship, or Circle Connect.
  - Copy is short and practical. Anything about law or tax says to confirm with a professional, the same rule as templates. All of it is a draft until leadership approves it (see decisions).
- [x] `lib/journey/stages.test.ts`: every link points to a slug that exists; stage and item ids are unique; every stage has 3–7 items. This stops broken links when content changes.
- [x] `lib/journey/related.ts`: reverse lookup from content to stages, worked out from the checklists. Each stage is defined in one place, and templates, tools and blog posts don't each carry their own tags.
- [x] `/resources/journey` (decided: lives under Resources): overview page with the 7 stages as a stepper. It's a horizontal track on desktop and a vertical list on mobile. Each stage card opens its page.
- [x] `/resources/journey/[stage]`: what this stage is, "you're here if", the checklist and related resources. Also the matching event formats (e.g. Hot Seat for `validation`/`fundraising`, Circle Breakfast for everyone) and links to get a mentor or post an Ask.
  - Ticking checklist items works for signed-out visitors too. Ticks are saved **in this browser only** (`localStorage`, wrapped in try/catch) and labelled "Saved on this device". Phase 2 moves them to the member's account.
- [x] Design: DM Sans, red/white/charcoal and Lucide outline icons. The only animation is a small tick and progress fill, and it's turned off under `prefers-reduced-motion`. Uses existing `globals.css` patterns, not a new style.
- [x] Wire-up: sitemap, site search index, `/llms.txt` and `/md` (AI-readable), JSON-LD (`HowTo`-style list per stage), and a "Find your stage" link on the home page and the resources hub.
- [x] Check: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`; browser check at 1440/768/390 for keyboard use, focus states and reduced motion.

## Phase 2: Your stage in your member account (needs the database)

- [ ] Migration `db/migrations/011_member_journey.sql`, written like 001–010 (no triggers, VARCHAR(36) ids, utf8mb4):
  - `member_journey` (member_id PK, stage, visibility `private`|`members` default **private**, updated_at)
  - `member_journey_items` (member_id, item_id, done_at; PK member_id+item_id)
  - Append it to the phpMyAdmin bundle for Hostinger.
- [ ] `lib/journey/store.ts` (server-only, parameterised queries) plus `/api/me/journey` (GET, PUT stage, PUT/DELETE item), all checked against the signed-in member. Item ids are checked against `JOURNEY_STAGES`, and nothing that isn't on the list is stored.
- [ ] On sign-in, offer once to copy this device's ticks into the account.
- [ ] `MemberWelcome`: a "Your stage" card with a stage picker, progress and the next 3 unticked items.
- [ ] Unit and integration tests (following `lib/members.integration.test.ts`). Record existing ids before a DB test and delete only new rows (see `tasks/lessons.md`).

## Phase 3: Later, each with its own plan once Phases 1–2 are live

- **"One step ahead" intros:** suggest a founder in the next stage up, through the existing Circle Connect intros. Only members who chose `visibility = members`, and with consent before any contact details are shared.
- **Accountability pods:** 4–6 founders at the same stage with a weekly check-in.
- **Milestone log:** short "shipped / closed / hired" posts to your Circle.
- **Stage digest email:** opt-in only, through the existing email outbox.
- **Contribution badges:** for helping others or hosting, never for paying.

These need moderation rules and consent decisions, so they aren't part of this build.

---

## Decisions (approved 11 Nov 2026)

Stages as listed; Journey sits under Resources; the site team drafts the checklists for leadership review (tracked in PENDING.md); in Phase 2 a member's stage is private by default.

### Phase 1 review (11 Nov 2026)
- `lib/journey/stages.ts` holds the stages and checklists; `links.ts` resolves each link against the tool registry, templates and verified DPIIT links; `progress.ts` validates saved progress; `views.ts` shapes data for the client.
- Pages: `app/resources/journey/page.tsx` and `app/resources/journey/[stage]/page.tsx` (7 pages pre-rendered). Client parts in `components/journey/` (map, checklist, browser-only store).
- Wired into the Resources menu and sub-nav, the resources hub, one home FAQ answer, the sitemap (8 URLs), site search, `/llms.txt`, `.md` copies and HowTo JSON-LD.
- Checked: typecheck, lint, 244 tests (14 new), production build; in a production server at 1440, 768 and 390 px: no horizontal overflow, ticking with mouse and keyboard, "Mark as my stage", progress kept across pages, no console errors. Animations are switched off under reduced motion.
- Known: the checklist copy is a draft until leadership approves it.

## Original questions

1. **Stage list:** are the 7 stages above right (names, order, number)?
2. **Navigation:** add "Journey" as its own top-nav item, or put it under Resources?
3. **Checklist copy:** may I write the first drafts? They'd link only to official sources and our own content and be clearly marked for leadership review before going live. Or will the team supply the content?
4. **Phase 2 default:** stage is private unless the member chooses to show it to other members. OK?
