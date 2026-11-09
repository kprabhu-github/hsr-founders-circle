# Pending: BLR Founders website

Everything still open after the Rize-inspired release (merged to `main` as `b7873e0`, 9 Nov 2026).
Grouped by who has to act. Tick items off here as they close, and keep this file short.

For the full long-term plan see [docs/ROADMAP.md](docs/ROADMAP.md); for QA steps see [docs/TESTING.md](docs/TESTING.md).

---

## 1. Decisions needed from leadership

- [ ] **Which Founder Circles launch first, and who hosts each.** Proposed: SaaS & AI, D2C & Consumer, Deeptech & Hardware, Bootstrapped, Women Founders, Services & Agencies. Data lives in `lib/circles.ts`. Change `status` from `"planned"` only when a Circle has a host and a first date.
- [ ] **Pitch Ready go/no-go.** Needs a pool of reviewers who have been through accelerators or raised a round. Status in `lib/circles.ts` (`PITCH_READY.status`).
- [ ] **Bengaluru neighbourhood chapters in the footer** (HSR, Koramangala, Indiranagar, Whitefield…): yes or not yet.
- [ ] **Premium plan.** ₹2,999/year is still a pricing hypothesis and shows only in preview mode.
- [ ] **What counts as a "verified founder"**, and what proof is proportionate.
- [ ] **Brand name.** The site says "BLR Founders" while `CLAUDE.md` and older docs say "HSR Founders Circle". Confirm the final name and update the docs to match.

## 2. Real content to collect (each section stays hidden until filled)

All of these live in `lib/community.ts`. Add only true, consented entries.

- [ ] `communityStats`: real member/event numbers. Shows in the homepage hero.
- [ ] `memberCompanies`: logos, each with the company's written permission. Shows as the "Founders in the Circle are building" strip.
- [ ] `organizers`: names, roles, photos and bios of the organizing team.
- [ ] `memberVoices`: approved member quotes, to replace the placeholder testimonials.
- [ ] `communityPhotos`: real event photos with participant consent, to replace the AI concept images.
- [ ] `contact`: official email, WhatsApp, LinkedIn and Instagram links. The footer shows a preview warning until these are added.
- [ ] Confirmed event dates, venues and registration links. Current events are concepts.
- [ ] An official logo file (SVG or transparent PNG) and the confirmed brand red.

## 3. Before the next production deploy

- [ ] Run migrations `db/migrations/002_mentorship.sql` and `003_resource_submissions.sql` on staging, then production (`npm run db:migrate`).
- [ ] Test the mentorship and resource submission forms end to end against the staging database (`npm run test:db`).
- [ ] Confirm `AUTH_DEV_BYPASS` is **not** set in the production environment. It is ignored in production, but it shouldn't be there at all.
- [ ] Connect the admin dashboard to real data. `/admin` already requires the Super Admin role on the server, but its figures and charts are still labelled examples.
- [ ] Re-run `npm run check:guide-links` and update `GUIDE_LAST_CHECKED` in `lib/government-support.ts`. The DPIIT limits (10 years, ₹200 crore) in `lib/founder-tools.ts` must match the official page.
- [ ] Privacy and DPDP Act review, plus a consent ledger, before importing any existing member records.
- [ ] Add CI on GitHub (typecheck, lint, test, build). The repo currently has no checks.

- [ ] **Founder tools API keys.** Add `ANTHROPIC_API_KEY` (AI idea validator, competition analyzer, audience finder) and `REDDIT_CLIENT_ID` / `REDDIT_CLIENT_SECRET` / `REDDIT_USER_AGENT` (Reddit problem finder) to the server environment, then redeploy. Until then those four tools show "Coming soon". See `.env.example`.
- [ ] **Reddit API terms.** Confirm our use fits Reddit's Data API terms (commercial use may need approval) before turning the problem finder on.
- [ ] **AI tool limits.** Defaults are 5 analyses per member per day and 60 per hour site-wide, held in memory on one server. Move to the database before running more than one instance.
- [ ] **Privacy notice.** Mention that text typed into the AI tools is sent to Anthropic to produce the result and isn't stored by us.

## 4. Code health (non-blocking)

- [x] ~~38 lint warnings~~: unused imports removed and content images moved to `next/image`. Lint is clean (9 Nov 2026).
- [x] ~~`docs/BUILD_STATUS.md` out of date~~: rewritten with current typecheck, lint, test and build results (9 Nov 2026).
- [ ] **Placeholder images are low resolution** (most under 400px wide) and look soft on large screens. Upload real photos at 1600px+ wide; `next/image` resizes them.
- [ ] Short badge labels on photos are still 9–11px (event slider chips, spotlight placeholder tags). These are fine as labels, but revisit when the real photos land.
- [ ] Delete the merged branch `feat/rize-inspired-founder-tools` on GitHub once no longer needed.

## 5. Next product work (from the roadmap)

- [ ] Event lifecycle: RSVP, waitlist, check-in, Google Maps venue link, consented gallery, recaps.
- [ ] Curated introductions and Ask & Offer with explicit contact-exchange consent.
- [ ] Email provider and official WhatsApp Business integration with opt-ins and approval workflow.
- [ ] Sponsor CRM, invoices and optional membership payments (webhooks idempotent; verification never tied to payment).
- [ ] More founder tools as members request them; Founder Templates open for member contributions.
