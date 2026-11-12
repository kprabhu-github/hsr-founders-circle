# Luma-style events for Founder Circle (branch `feat/events`)

Reference: https://luma.com (features only, in our own design: DM Sans, red/white/charcoal, Lucide outline icons). Events move from the static list in `lib/events/events.ts` to MySQL. Sample events stay preview-only.

**Decisions (10 Nov 2026):** organizers create events (super admins, chapter admins and organizers, scoped to their chapter); members register. Free and paid tickets. Email through Resend. Built on `feat/events` from `main`; the AI work is committed separately on `feat/ai-readable`.

## What Luma does, and what we build

| Luma feature | Founder Circle today | Plan |
|---|---|---|
| Event page: cover, time, place, hosts, who's going | Calendar cards only, "Register" goes to an outside link | **Phase A** `/events/[slug]` |
| Add to calendar, subscribe to a calendar | None | **Phase A** `.ics` per event + `/events.ics` feed |
| Map link, address hidden until you're in | `venue` can be null | **Phase A** Google Maps link; address shown only to confirmed guests if the organizer chooses |
| One-click RSVP, capacity, waitlist | None | **Phase B** |
| Approval required, custom questions | None | **Phase B** |
| Guest list, CSV export, cancel | None | **Phase B** |
| Confirmation, reminders, waitlist and approval emails | No email service | **Phase C** Resend, with an outbox so nothing is sent twice |
| Host messages to guests | None | **Phase C** organizer drafts, a second organizer approves, then it sends |
| QR ticket and check-in scanner | None | **Phase D** |
| Paid tickets, refunds | None | **Phase E** Razorpay |
| Feedback, photos, recap | Gallery uses concept images | **Phase F** with photo consent |
| Anyone can host, public discovery | n/a | **Skipped**: organizers only, as decided |
| Event chat | WhatsApp groups exist | **Skipped** |

## Rules that apply to every phase

- Every permission is checked on the server, in each page and each action. Organizers only see and edit events in their own chapter.
- Paying never grants a verified-founder badge or any role.
- Nobody gets an email they didn't agree to: event emails go only to that event's guests; announcements need the guest's opt-in.
- The guest list, answers and ticket codes are never shown on public pages; the public page shows only a count and, if guests opt in, first names.
- Every create, publish, approve, check-in, refund and email send is written to `audit_events`.
- No control looks live before its backend exists (CLAUDE.md).

## Phase A: events in the database, the event page and calendars (built 10 Nov 2026)

- [x] Migration `006_events.sql`: `events` (chapter, slug, title, format, summary, description, IST date and times, area, venue, address visibility, maps link, capacity, registration mode, visibility, status, calendar sequence) and `event_hosts`.
- [x] `lib/events/access.ts`: organizer scope for `super_admin`, `chapter_admin`, `organizer`.
- [x] `lib/events/store.ts`: public reads (published and cancelled; members-only for active members; drafts only for organizers in scope) and organizer writes, each in one transaction with an audit row.
- [x] `/events` reads from the database; cards link to the event page; cancelled events stay listed and marked.
- [x] `/events/[slug]`: generated cover, date and IST time, venue with Google Maps link, hosts, description, registration state, "Add to calendar" (Google and .ics), organizer edit link.
- [x] `/events/[slug]/calendar.ics` and the `/events.ics` feed (public events only, no hidden addresses).
- [x] `/admin/events`: list, new, edit, publish, move back to draft, cancel; chapter-scoped. Links from the admin hub and, for organizers, the member portal.
- [x] Site search includes database events (public only).
- [x] Tests: 11 unit tests (validation, address privacy, IST to UTC, ICS escaping and folding) and 3 database tests (chapter scope, drafts, publish and cancel, members-only, slug clashes, audit rows).
- Covers: generated from the title and format instead of the concept photos, which aren't real event pictures. Uploads wait for a storage choice.
- Review (10 Nov 2026): an independent code review found no critical issues. Fixed:
  - `/events` and site search keep working if the database is down or `006` hasn't run (a "couldn't load" note on `/events`; search drops events). A visitor whose account can't be checked is treated as signed out. Event pages get a branded error page.
  - Edits carry the version the organizer loaded, so a stale tab can't overwrite someone else's changes.
  - The search cache resets when an event changes; shared cache times for search (2 min) and `/events.ics` (5 min) are shorter.
  - The calendar and search read a year of past events instead of every event ever.
  - Unknown or archived chapters are refused cleanly.
  - Calendar text strips bare carriage returns and control characters.
  - Timestamps are stored as UTC.
  - Editor errors move focus to the field and are linked to it.
  - Events without an end time count as two hours long.
- Known limits: an end time must be on the same day (leave it blank for events past midnight). A Chapter Admin or Organizer role granted without a chapter manages every chapter, the same rule as Circle Connect, so always set the chapter when granting it.

## Phase B: registration (built 10 Nov 2026)

- [x] Migration `007_event_registrations.sql`: `event_questions`, `event_registrations` (pending, confirmed, waitlisted, declined, cancelled; answers; ticket code for Phase D; microsecond waitlist order), one registration per member per event.
- [x] Register card on the event page: one click, or the event's questions first (short answer, paragraph, pick one, tick box; up to five). Shows places left, "Full: new sign-ups join the waitlist", and your status with your waitlist number.
- [x] Capacity and waitlist: the event row is locked while seats are counted, so five people racing for two seats get exactly two confirmed (tested). Cancelling, removing a guest or raising the capacity moves the next people up in order. Capacity can't go below the confirmed count.
- [x] Approval mode: requests wait for an organizer; approving gives a seat or a waitlist place; declined people can't re-register.
- [x] Members-only events need an active account; public events allow anyone signed in. Registration closes when the event starts.
- [x] Confirmed guests now see the venue address and map link; others still see only the area.
- [x] Consent recorded in `consent_log` (`event_registration`) for sharing name, email and answers with organizers.
- [x] Member portal: "My events" (`/member/events`) with status; cancel from the event page.
- [x] Admin: guest list per event with counts and filters, approve/decline/remove, answers, CSV export (formula-safe, never cached), chapter-scoped.
- [x] An event people registered for can't go back to draft; organizers cancel it instead.
- [x] Tests: 7 unit tests (seats, waitlist moves, the registration gate, answers, questions, CSV) and 5 database tests (the race, cancel and re-join, capacity changes, approvals, answers, members-only, chapter limits, venue reveal, consent).
- No emails yet: guests see their status on the page and in My events until Phase C.
- Review (10 Nov 2026): an independent code review found no critical issues. Fixed:
  - The editor now takes the saved question ids back after each save. Before, a second save without reloading recreated new questions, and guests' answers silently disappeared from the guest list.
  - Sign-ups and event creation no longer deadlock when several happen at once. Found by a new test that runs four events × four people at the same time (stable over five runs). Deadlocks the database resolves are retried.
  - Switching registration off keeps the questions and answers. Guests with a place still see their status and can cancel. Pending requests can be declined but not approved while registration is off.
  - Once a question has answers, its type and existing choices are locked and it can't be deleted. Wording, "required" and new choices are still allowed.
  - After the event starts: guests can't cancel on the site, and removing someone doesn't pull a waitlisted person in.
  - Declined guests see their status instead of the form.
  - Two questions can't share an id.
  - Answer errors focus and mark the field. Tick-box questions say "(required)". Guest-list actions are announced to screen readers.
  - On phones, a hidden table label no longer makes admin tables scroll sideways.

## Phase C: email (Resend) (built 10 Nov 2026)

- [x] Migration `008_event_email.sql`: `email_outbox` (unique dedupe key, claim token, retries, expiry), `member_email_preferences`, `event_registrations.updates_opt_in`, `event_announcements` (a database check stops the author approving their own).
- [x] Outbox: emails are written in the same transaction as the change behind them and sent right after the response (`after()`), with the cron as a safety net. Each row is claimed by one worker. Retries after 2, 4, 8 and 16 minutes; a message Resend rejects (400/422) is marked failed; a bad key or an outage is retried. The dedupe key goes to Resend as the Idempotency-Key. Nothing is queued while email isn't configured, so switching it on never sends a backlog.
- [x] Emails: request received, confirmed (with `.ics`), waitlisted (with number), moved off the waitlist (with `.ics`), declined, removed, event changed (date, time or place only; `.ics` for confirmed), event cancelled. The venue and calendar file only go to confirmed guests.
- [x] Reminders: "Tomorrow" when 3 to 24 hours away and "Starting soon" up to 2h15m before, at most one each per guest, dropped if not sent before the start. On by default; switch in My events or the unsubscribe link.
- [x] `/api/cron/events` (Bearer `CRON_SECRET`, every 15 minutes): reminders, sending and retries, and clearing email bodies after 30 days.
- [x] Unsubscribe: signed links, one-click for mail apps (List-Unsubscribe-Post), and a confirm page for people. Service emails about your own place can't be switched off.
- [x] Organizer messages on the guest list: draft, a different organizer approves and sends, only to guests who ticked "email me updates", at most 3 per event per day.
- [x] Consent recorded: `event_updates` (opt-in and out) and `event_reminders` (on or off).
- [x] Tests: 9 unit tests (tokens, templates and escaping, venue privacy, header safety, Resend payload, retry rules, settings, message validation) and 4 database tests (every email trigger, announcements and the two-person rule, the worker's send, retry and fail, reminders once and the off switch).
- Not done: email to organizers about new approval requests; a full email preferences page.
- Review (10 Nov 2026): an independent code review found no critical issues. Fixed:
  - Approving a message now locks the event before reading anything. Two simultaneous approvals can't break the 3-a-day cap, and a guest who cancels while one is being approved isn't emailed.
  - One sender per server process. A Resend rate limit puts the batch back without using up retries, so a rush of sign-ups doesn't end in "failed" confirmations.
  - Every message expires (at the event start, or 48 hours for after-the-fact news), and the worker never claims expired mail. Switching email off and on again can't send stale messages.
  - Cancelling, being removed, or the event changing or being cancelled drops mail still queued for the old situation. A rescheduled event gets fresh reminders for its new time.
  - Optional mail (reminders, messages) is only queued when unsubscribe links can be signed.
  - Guest emails are written in batches, with the event read once, so a big guest list doesn't hold the event lock for long.
  - Cancelled-event emails carry a calendar file that removes the event from confirmed guests' calendars.
  - Worker updates check their own claim. The cron clears old bodies even while email is off. Consent is only recorded when a choice changes, including opting out on re-registering. Messages can't go out after the event starts, and a message that reached nobody doesn't count towards the cap.

## Phase D: tickets and check-in (built 10 Nov 2026)

- [x] Migration `009_event_checkin.sql`: who checked each guest in, and a walk-in flag.
- [x] QR ticket on the event page for confirmed guests: made on our server (`qrcode`), with the code to read out (ABCD-EFGH-JK, no 0/O or 1/I). The code is also in the confirmation, "place opened up" and reminder emails.
- [x] The QR holds a link, `/checkin/{code}`. An organizer who scans it with an ordinary phone camera lands on the event's check-in screen with the code filled in. Anyone else sees a plain "this is a ticket" page that reveals nothing.
- [x] `/admin/events/[id]/checkin`: a camera scanner (the browser's own QR reader where there is one, `jsqr` loaded only on this page for iPhones), a typed-code box, a searchable door list with check-in and undo, and a live count.
- [x] Results: checked in (with Undo), already checked in (with the time), not confirmed, a different event's ticket, not a ticket. Check-in opens 6 hours before the start and closes 12 hours after; never for cancelled events.
- [x] Walk-ins: an organizer enters a member's sign-in email, and if there's a seat they're confirmed and checked in at once. People without an account sign in on their phone and register. Declined people need a second look.
- [x] Guest list and CSV show check-in times and walk-ins.
- [x] Tests: 4 unit tests (reading codes, the window, a real QR encode-and-decode, the email ticket line) and 4 database tests (scan, already, waitlisted, wrong event, junk, other chapters, undo, closed window, cancelled event, walk-ins, ticket only once confirmed).
- Not verified: the live camera scan, because the preview browser blocks cameras. Try it on a real phone before the first event.
- Review (10 Nov 2026): an independent code review found no critical or high issues. Fixed:
  - A check-in goes with the place: cancelling, being declined or re-registering clears it, and counts only include confirmed guests.
  - The camera is always switched off after a failed start, when leaving the page, or when the phone locks.
  - The browser's built-in reader is only used if it really supports QR codes, otherwise `jsqr` (now loaded when the desk opens, not at the first scan).
  - Undo can't crash the desk.
  - A code held in front of the camera is handled once.
  - Desks on several phones refresh every 30 seconds.
  - One live region announces each result, even a repeat.
  - A clear message when the site isn't on https.
  - Walk-ins follow the members-only rule and retry deadlocks; closed accounts can't be scanned in; the desk says when an event is cancelled or unpublished.
  - The ticket code generator is shared, and the ticket alphabet sits in a tiny module so the desk doesn't pull in zod.

## Phase E: paid tickets (Razorpay) (built 10 Nov 2026)

- [x] Migration `010_event_payments.sql`: event price (paise) and refund window; registration status `awaiting_payment` with a hold time; `event_orders` (receipt, Razorpay order and payment ids, refund state); `webhook_events` (each Razorpay event handled once).
- [x] Editor: price in rupees (₹1 to ₹1,00,000, blank for free) and a refund rule the organizer must choose (no refund, or a full refund up to 24h / 48h / 3 days / 7 days before, or until the start). Paid tickets need registration on this site and Razorpay keys on the server. The price locks once anyone has started paying.
- [x] Guests: "Register and pay ₹X" holds the seat for 15 minutes and opens Razorpay Checkout. A seat is confirmed only when our server has checked the payment: the Checkout signature against our own order id, then the payment fetched from Razorpay as captured with the right amount, or a signed webhook. A held seat counts towards capacity; when the hold runs out it goes to the waitlist.
- [x] Waitlist and approval on paid events: the person offered a seat gets a day (never past the start) to pay, with an email. A payment that arrives after the hold ended is refunded in full automatically.
- [x] Refunds: in full when a guest cancels inside the event's window, always when an organizer removes someone or cancels the event. Sent by a worker after each change and by the cron; the fixed receipt per order means a repeat can never refund twice.
- [x] Emails: receipt line on the confirmation ("a payment receipt, not a tax invoice"), "a place is yours if you pay", "your held place was released", "refund on its way".
- [x] Webhook `/api/payments/razorpay/webhook`: signature checked on the raw body; `payment.captured`, `order.paid`, `refund.processed`, `refund.failed`.
- [x] Organizers see each guest's payment state in the guest list and CSV. Paid events can't take free walk-ins.
- [x] Test mode is shown on the page whenever the keys are `rzp_test_`.
- [x] Tests: 8 unit tests (signatures, API calls, price parsing, holds, the refund window, payment emails) and 5 database tests against a stand-in Razorpay (holds and capacity, forged and borrowed signatures, duplicate webhooks, expired hold then late payment refunded once, wrong amount, all refund paths and a refund outage, price lock, paid approvals, walk-ins).
- Not done: GST tax invoices (receipts only, until leadership decides); partial refunds; discount codes.
- Not verified: a real Checkout payment. Do one with Razorpay test keys before going live.

## Phase F: after the event

- [ ] Feedback form to checked-in guests.
- [ ] Event photo gallery with consent and takedown; replaces concept images only with approved photos.
- [ ] Recap page (can use the Phase 4 AI draft later, organizer approves).

## Needed from you, and when

| Item | Needed by |
|---|---|
| Who is an organizer for HSR Layout (names/emails to give the role) | Phase A |
| Where uploaded cover images and photos should live (Hostinger disk is wiped on redeploy; options: Cloudinary, S3, or keep picking from `/public/assets`) | Phase A for covers, Phase F for photos |
| Resend account, a sending address (e.g. events@foundercircle.org.in) and DNS records added at the domain | Phase C |
| Whether Hostinger's plan has cron jobs | Phase C reminders |
| Razorpay account with test keys, then live keys | Phase E |
| Refund policy, GST registration and invoice details | Phase E |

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

---

# Step-by-step forms (ported from Dapta Forms, MIT) — 2026-11-13

Goal: one question per screen (Typeform-style), as in Dapta Forms' public player, in our own DM Sans / red-charcoal look. Backends and validation stay as they are.

- [x] `lib/step-form.ts`: pure field types, checks, FormData packing, option letters (+ tests)
- [x] `components/step-form/StepForm.tsx`: player — progress bar, one field per screen, Enter to continue, Ctrl/⌘+Enter in long answers, auto-advance on single choice, A–Z option keys, Back, review screen, server errors jump to their question, reduced-motion safe
- [x] Join onboarding preview (`components/JoinForm.tsx`)
- [x] Circle Connect intake (`components/circle-connect/IntakeWizard.tsx`), autosave and restore kept
- [x] Mentor application + mentorship request (`components/MentorForms.tsx`)
- [x] Resource submissions (`components/ResourceSubmissionForm.tsx`)
- [x] Event registration questions (`components/events/RegisterCard.tsx`)
- [x] PreferencesForm stays a single settings panel (it edits saved settings; stepping through screens to change one toggle would be worse)
- [x] MIT notice for Dapta in THIRD_PARTY_NOTICES.md
- [x] typecheck, lint, test, build; browser check at 1440 / 390, keyboard, reduced motion

## Review

- Shared player: `lib/step-form.ts` (pure, 13 tests), `components/step-form/StepForm.tsx`, `StepControl.tsx`, `useActionStepForm.ts`; styles at the end of `app/globals.css` (`.sf-*`).
- Server actions, validators and autosave are unchanged. Each screen runs the same validator the server uses, so wording matches.
- Checked in the browser: Join (both paths) at 1440 and 390 wide, Enter/letter keys/click auto-advance, arrow keys only select, required consent, no sideways scroll. Mentor cap and LinkedIn rule, intake branching (18 → 21), registration card, via a temporary page with sample props.
- Not checked: real submissions and the server-error jump, because the local MySQL (Docker, port 3307) was not running. Reduced motion is handled in CSS but was not emulated.
