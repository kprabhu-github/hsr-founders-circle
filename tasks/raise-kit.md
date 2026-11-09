# Raise Kit: fundraising prep, adapted from the "Seed" skill pack

Reference studied 2026-11-09:
- Article: https://gabriel-conteudos.vercel.app/c/seed (Portuguese walkthrough; parts 2–10 are email-gated, only part 1 read)
- Source: https://github.com/Jakeschincariol/seed-skill (MIT, Jake Schincariol). 11 Claude Code skills that write into a `seed/` folder, each picking up where the last stopped.

We borrow the **method and the sequence**, written in our own voice, for Indian founders, inside the existing tools system. No copied prompts or copy. Credit the repo in a footnote (MIT).

## What Seed does vs. what we already have

| Seed skill | What it does | BLR Founders today | Action |
|---|---|---|---|
| `seed-scout` | Counts complaints in rivals' 1–2★ App Store reviews | `competition-analyzer` (AI) | **Extend later**: optional "paste reviews" input. No App Store scraping in v1 |
| `seed-market` | TAM/SAM/SOM with sources | `market-size` calculator | Keep, feed into workspace |
| `seed-model` | 36-month model: burn, runway, break-even | `revenue-projection`, `unit-economics`, `RunwayCalculator` | **Add** `raise-model`: 36-month burn/runway/break-even with the raise amount |
| `seed-plan` | 9-section business plan, numbers cross-checked | None | **Add** AI `business-plan` (members) |
| `seed-deck` | 10-slide self-contained deck, print to PDF | None | **Add** `pitch-deck`: AI drafts slide text, rendered in our design, print-to-PDF |
| `seed-coach` | Hard investor questions tailored to your numbers | Pitch Ready (planned program) | **Add** AI `pitch-coach` (members), links to Pitch Ready / Hot Seat |
| `seed-terms` | Explains SAFE/term sheet, dilution math | None | **Add** `dilution` calculator (no AI) + AI `term-explainer` with India instruments (iSAFE, CCPS, CCD) and "not legal advice" |
| `seed-dataroom` | Data room checklist, flags gaps | None | **Add** `data-room` checklist, India-specific (DPIIT, MCA filings, cap table, SHA, ESOP, IP assignment) |
| `seed-updates` | Monthly investor update | None | **Add** AI `investor-update` (members) |
| `seed-investors` | Ranks investors from fund sites + SEC Form D | `/resources/investors` (readiness, consent-based intros) | **Replace** with an "investor-fit brief" (what kind of investor fits you) → existing intro request. No contact lists; Form D is US-only anyway |
| `seed-closer` | Sends cold emails from your Gmail, follows up, books calls | — | **Drop.** Conflicts with our published stance ("warm, consent-based introductions, not a spreadsheet of cold contacts") and the no-unapproved-outreach rule |

## Shape of the feature

- **Where:** a new tools group "Prepare the raise" on `/resources/tools`, plus a "Raise Kit" section on `/resources/investors` that shows the order (numbers → plan → deck → coach → data room → terms → updates).
- **Continuity (Seed's `seed/` folder):** a browser-only "raise workspace" (`localStorage`, versioned key) that each tool reads and writes, so the plan pre-fills from the model and the deck from the plan. Nothing leaves the browser except what an AI tool sends to our server for that one request. Export/import as JSON.
- **AI tools** follow the existing pattern: `lib/idea-tools/ai/{schemas,prompts}.ts` + `runAiToolAction` (sign-in, per-member daily limit, site-wide hourly cap, zod structured output).
- **Honesty copy on every tool:** no promise of funding; not legal, tax or investment advice; numbers only as good as your assumptions.

## Checklist

### Phase 1: no-AI foundations
- [x] `lib/idea-tools/raise-workspace.ts` (pure parse/merge) + `components/idea-tools/raise-store.ts` (localStorage via useSyncExternalStore, in-memory fallback), download / load / clear bar
- [x] `raise-model` tool: 36-month burn, runway with and without the raise, break-even month, cash low point, peak burn
- [x] `dilution` tool: pre/post-money, SAFE/iSAFE/note conversion with cap and discount, ESOP pool top-up (pre-money method), effective pre-money, optional price per share. Raise amount carries over from the model
- [x] `data-room` checklist: 24 India-specific items, pre-seed vs seed, status per item, "gather next" with required items first
- [x] Registry: new group "Prepare the raise", cards, `/resources/tools/[slug]` wiring

### Phase 2: AI writing tools (members)
- [x] `business-plan`: 9 sections, pre-filled from workspace numbers; flags numbers that don't reconcile
- [x] `pitch-coach`: 15 hard questions tailored to the plan and competitors, with what a strong answer covers
- [x] `investor-update`: monthly update from a short form (highlights, numbers, asks, lowlights)
- [x] Schemas, prompts, action allow-list, rate-limit tests, refusal/upstream error paths

### Phase 3: deck and terms
- [x] `pitch-deck`: AI drafts 10 slides from the plan → rendered in site design, print stylesheet for PDF
- [x] `term-explainer`: paste a term sheet / SAFE → plain-English clauses + "ask your lawyer" flags; nothing stored server-side

### Phase 4: tie into the community (needs leadership OK)
- [x] Investor-fit brief (stage, cheque size, sector, geography) → pre-fills the existing readiness/intro request
- [x] "Book a Hot Seat with this deck" link from `pitch-coach` / `pitch-deck`
- [ ] Optional: save workspace to member account (DB). **Deferred:** needs a migration on the live MySQL database and a decision on storing founders' financials server-side

### Verification (each phase)
- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`
- [ ] 1440 / 768 / 390px, keyboard focus, reduced motion, print preview for the deck
- [ ] AI tools: signed-out, not-configured, limited, invalid and refusal states all render

## Decisions needed

1. Drop the Closer (automated investor email) entirely? Recommended: yes.
2. Investor finder: replace with the investor-fit brief + intro request (recommended), or a curated, approved list of Indian funds maintained by admins?
3. Start with Phase 1 only, or Phases 1–2 together?

## Review: Phase 1 (2026-11-09)

Shipped three no-AI tools under a new "Prepare the raise" group on `/resources/tools`:
`/resources/tools/raise-model`, `/resources/tools/dilution`, `/resources/tools/data-room`.

- Logic is pure and tested: `lib/idea-tools/{raise-model,dilution,data-room,raise-workspace}.ts`, 14 tests in `raise-tools.test.ts` (105/105 suite green).
- The tools share one browser-only workspace, standing in for Seed's `seed/` folder. Saved values are checked when read (short strings only, `__proto__` dropped, unknown versions ignored).
- Updated the tools FAQ, which wrongly said nothing leaves the browser, though the AI and Reddit tools send input to the server.
- Verified: typecheck, lint, `npm run build` (349 pages); in the browser at desktop and 375px: values carry from model to dilution, holdings add to 100%, no console errors, no horizontal scroll.
- Not yet done: the "Raise Kit" guide section on `/resources/investors` (planned with Phase 2, once there's more than three tools to sequence). The data-room items are general guidance and want a once-over from a CS or startup lawyer before launch.

## Review: Phases 2–4 (2026-11-09)

Six more tools under "Prepare the raise" (nine in all), plus a Raise Kit guide on `/resources/investors`:

- **AI, members only:** business plan writer, pitch deck drafter (print/PDF with speaker notes on screen only), pitch coach, term sheet explainer, investor update writer. They share the idea tools' sign-in check and AI quota (`withAiQuota` in `actions.ts`), use one structured call (`runStructured`) and tag the founder's text as data. Prompts forbid invented figures: missing facts come back as `[add: …]`. They read the runway/dilution numbers through `raise-ai/numbers.ts`.
- **No AI:** investor-fit brief: which kinds of investor fit the round size and stage, the usual instrument and timeline, and a brief to paste into the readiness request. No investor names or contacts.
- One company profile is written once and shared by plan, coach and deck (workspace `profile` section). Term-sheet text is deliberately not saved.
- Verified: 116/116 tests, typecheck, lint, build (355 pages); browser check of the investor-fit brief, profile saving, the investors-page guide, the Hot Seat anchor, and deck/term layouts rendered from sample data on a temporary page, since deleted.
- **Not verified end to end:** a real AI run. There's no `ANTHROPIC_API_KEY` locally, and production needs a signed-in member to run them.

## Deploys

As of 2026-11-09, pushes to `main` deploy to production automatically. The project was already linked to GitHub, but Git deployments were switched off in the project settings, so deploys had been done with `vercel deploy --prod`.
