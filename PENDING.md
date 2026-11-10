# Pending: Founder Circle website

Everything still open after the home page QC release (merged to `main` as `fef48de` and live on Hostinger at foundercircle.org.in, 10 Nov 2026).
Grouped by who has to act. Tick items off here as they close, and keep this file short.

For the full long-term plan see [docs/ROADMAP.md](docs/ROADMAP.md); for QA steps see [docs/TESTING.md](docs/TESTING.md).

---

## 1. Decisions needed from leadership

- [ ] **Which Founder Circles launch first, and who hosts each.** Proposed: SaaS & AI, D2C & Consumer, Deeptech & Hardware, Bootstrapped, Women Founders, Services & Agencies. Data lives in `lib/circles.ts`. Change `status` from `"planned"` only when a Circle has a host and a first date.
- [ ] **Pitch Ready go/no-go.** Needs a pool of reviewers who have been through accelerators or raised a round. Status in `lib/circles.ts` (`PITCH_READY.status`).
- [ ] **Bengaluru neighbourhood chapters in the footer** (HSR, Koramangala, Indiranagar, Whitefield…): yes or not yet.
- [ ] **Premium plan.** ₹2,999/year is still a pricing hypothesis. Since 10 Nov 2026 the Founder Premium card shows on the live home page, labelled "Paid plan · pricing not final" with a "Register interest" button and no payment. Approve the price and benefits, or ask to hide the card again.
- [ ] **What counts as a "verified founder"**, and what proof is proportionate.
- [x] ~~**Brand name.**~~ Confirmed as **Founder Circle** (singular) on 10 Nov 2026; all site copy now uses it.
- [ ] **Update the docs to the new name.** `CLAUDE.md`, `README.md` and `docs/*` still say "HSR Founders Circle" or "BLR Founders".

## 2. Real content to collect (each section stays hidden until filled)

All of these live in `lib/community.ts`. Add only true, consented entries.

- [ ] `communityStats`: real member/event numbers. Shows in the homepage hero.
- [ ] `memberCompanies`: logos, each with the company's written permission. Shows as the "Founders in the Circle are building" strip.
- [ ] `organizers`: names, roles, photos and bios of the organizing team.
- [ ] `memberVoices`: approved member quotes, to replace the placeholder testimonials.
- [ ] `communityPhotos`: real event photos with participant consent, to replace the AI concept images.
- [ ] `contact`: official email, WhatsApp, LinkedIn and Instagram links. The footer shows a preview warning until these are added.
- [ ] Confirmed event dates, venues and registration links. Current events are concepts.
- [ ] An updated official logo file (SVG or transparent PNG) and the confirmed brand red. The current `public/brand/founder-circle-logo.png` is a 480px PNG.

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

## 3a. Hosting (Hostinger and Vercel)

- [ ] **Turn on Google sign-in on Hostinger.** `/api/health` reports `googleSignIn: false`. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in hPanel → Environment variables. Then add `https://foundercircle.org.in` and `https://foundercircle.org.in/api/auth/callback/google` to the Google OAuth client and redeploy (`docs/DEPLOY_HOSTINGER.md`, step 5).
- [ ] **Hostinger deploys are manual zip uploads**, not linked to GitHub, so pushing to `main` does not update foundercircle.org.in. Each release: `git archive --format=zip -o deploy/hsr-founders-circle.zip main`, then hPanel → Deployments → Redeploy → Upload new files → Save and redeploy. Or connect the app to GitHub `main` so it auto-deploys.
- [ ] **Pick one live site.** Vercel (`hsr-founders-circle.vercel.app`) also deploys every push to `main`. Keep it as a preview or disconnect it.
- [ ] Remove the old `snow-mandrill-410192.hostingersite.com` app if nothing uses it. It resets every connection.

## 4. Code health (non-blocking)

- [x] ~~38 lint warnings~~: unused imports removed and content images moved to `next/image`. Lint is clean (9 Nov 2026).
- [x] ~~`docs/BUILD_STATUS.md` out of date~~: rewritten with current typecheck, lint, test and build results (9 Nov 2026).
- [ ] **Placeholder images.** On 10 Nov 2026 the concept photos were cleaned (mockup borders, baked-in badges and slider dots removed) and AI-upscaled to about 900–1660px. They are sharper but still AI concept images. Replace them with real photos at 1600px+ wide.
- [ ] `public/assets/founder-get-together.webp` and `founder-community.webp` have old mockup text baked into the picture. Neither is used any more; delete them, or replace them with clean images.
- [ ] Short badge labels on photos are still 9–11px (event slider chips, spotlight placeholder tags). These are fine as labels, but revisit when the real photos land.
- [ ] Delete the merged branches `feat/rize-inspired-founder-tools` (GitHub) and `style/home-qc-polish` (local) once no longer needed.

- [ ] There is no site-wide error page (`app/error.tsx`), so a database outage shows Next.js's plain default error on most pages. Event pages have their own (`app/events/[slug]/error.tsx`); add a branded one for the rest of the site.

## 5. Next product work (from the roadmap)

- [ ] Event lifecycle (Luma-style plan in `tasks/todo.md`). **Phases A and B built on `feat/events` (10 Nov 2026):** events in the database, event pages, Google Maps links, "Add to calendar" and the `/events.ics` feed, the organizer editor at `/admin/events`, registration with capacity, waitlist, approval, questions, My events and the guest list with CSV export, Resend emails, reminders and organizer messages, QR tickets with door check-in and walk-ins, and paid tickets through Razorpay. Still to come: feedback, photos and recaps (F).
- [ ] **Before events go live:** run `npm run hostinger:migrate` to apply `006_events.sql` to `010_event_payments.sql`, then give the organizers their role. There's no role screen yet, so a Super Admin runs this once per person in phpMyAdmin (replace the email; leave `scope_chapter_id` as the HSR Layout chapter id, or NULL for network-wide):
  `INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) SELECT UUID(), id, 'organizer', (SELECT id FROM chapters WHERE slug = 'hsr-layout') FROM member_accounts WHERE email_normalized = 'name@example.com';`
- [ ] **Turn on event email:**
  1. Create a Resend account and add `foundercircle.org.in`. Add the DNS records it shows (SPF, DKIM, and ideally DMARC) at the domain registrar, and wait until Resend marks it verified.
  2. On Hostinger, set `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `Founder Circle <events@foundercircle.org.in>`), `EMAIL_REPLY_TO` and `CRON_SECRET` (`openssl rand -hex 24`).
  3. Add a Hostinger cron job every 15 minutes: `curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://foundercircle.org.in/api/cron/events`.
  4. Register for a test event with your own account and check the confirmation, waitlist and reminder emails arrive (and not in spam).
- [ ] Resend's free plan allows 100 emails a day and 3,000 a month. A busy event day (confirmations plus two reminders each) can pass 100, so move to a paid plan before the first big event.
- [ ] Add event emails, reminders and organizer messages to the privacy page, and name Resend as the email provider.
- [ ] Before the first event, test check-in on the real phones organizers will use: open `/admin/events/{id}/checkin`, allow the camera, and scan a ticket from another phone. Also try scanning with the phone's own camera app. The camera needs the site on https, which Hostinger provides.
- [ ] **Turn on paid tickets (only once leadership approves charging for events):**
  1. In Razorpay (test mode first), copy the key id and key secret into `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on Hostinger.
  2. Add a webhook pointing at `https://foundercircle.org.in/api/payments/razorpay/webhook` for `payment.captured`, `order.paid`, `refund.processed` and `refund.failed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
  3. Keep "automatic capture" on in Razorpay's payment settings (the default). Seats are only confirmed for captured payments.
  4. Make a paid test event, pay with a Razorpay test card, cancel inside the refund window, and check the refund shows in Razorpay. Then switch to live keys.
- [ ] Decide whether event tickets need GST invoices. Today guests get a payment receipt by email that says it isn't a tax invoice. Also confirm the refund rule organizers should normally choose.
- [ ] Event covers are generated from the title and format for now. Uploaded cover photos need a storage choice (Cloudinary or S3), because Hostinger clears uploaded files on redeploy.
- [ ] Curated introductions and Ask & Offer with explicit contact-exchange consent.
- [ ] Email provider and official WhatsApp Business integration with opt-ins and approval workflow.
- [ ] Sponsor CRM, invoices and optional membership payments (webhooks idempotent; verification never tied to payment).
- [ ] More founder tools as members request them; Founder Templates open for member contributions.
