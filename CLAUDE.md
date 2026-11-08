# CLAUDE HANDOFF — HSR Founders Circle

## Mission

Continue this **existing** Next.js 16 + React 19 + TypeScript codebase. Treat its UI and design direction as approved: **do not rebuild the site from scratch and do not replace the layout with generic Tailwind templates**. Focus on building stable, accessible, maintainable components and integrating a real backend in stages.

## Brand and product decisions (locked unless leadership explicitly changes them)

- Product: **HSR Founders Circle**, **not HSR Founders Club** (the latter is a separate reference/competitor).
- Goal: up to 10,000 **verified and engaged** founders throughout India, beginning in Bengaluru.
- Eligibility: open community with a **verified founder** tier.
- Commercial model: Free core + optional Premium (₹2,999/year is **a pricing hypothesis**, not an approved live charge).
- Verification must be **independent of subscription payment**.
- Value proposition: founder connections, events, shared business opportunities, practical mentoring and learning.
- Chapters: centrally governed; local chapter admins/organizers receive scoped permissions.
- Replace prior tools only after leadership approval and approved migration of current records.
- DM Sans for all typography, consistent Lucide outline icons, red/white/charcoal palette, restrained animation, editorial custom sections.
- Do not lose existing event carousel, concept photography, gallery, testimonials, frontend onboarding or dashboards.

## Project commands

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

The current environment could not complete npm install, so verify `npm run build` yourself before deployment.

## Included routes

`/`, `/about`, `/join`, `/founders`, `/events`, `/gallery`, `/programs`, `/membership`, `/partners`, `/resources`, `/member`, `/admin`.

## Six website features to preserve and expand

1. **Find Your Circle** — founder matching preview and gated introduction requests.
2. **Founder Spotlight** — meaningful startup stories with photos, profiles and lessons.
3. **Event archive** — real past events, gallery, speaker insights, meeting notes and follow-ups.
4. **Ask & Offer** — mutual aid, requests, collaborations and outcomes.
5. **Our Story & Meet the Organizers** — approved community history, mission and leadership identities.
6. **Recurring Programs & Membership Benefits** — Circle Breakfast, Founder Hot Seat, Founders After Hours, membership tiers and partner perks.

The components already include UI prototypes for these features. Extend them without dropping approved sections.

## First development steps

1. Install dependencies and run `npm run typecheck`, `npm run lint`, `npm run build`. Fix any genuine compile/runtime issues; avoid changing visuals while doing so.
2. Check all pages at 1440px, 768px and 390px, interactions, keyboard focus and reduced motion.
3. Replace sample data with well-typed service interfaces, then make a backend design. Refer to `docs/SCHEMA.sql` as a **starting sketch**: audit it and add migrations/RLS policies before using in Supabase.
4. Implement authentication and **new/existing member onboarding** with verified email or OTP, safe account claiming, duplicate review and separate email/WhatsApp consent.
5. Implement admin-approved founder verification and chapter-scoped authorization. Do not conflate founder proof, payment and operational privileges.
6. Add event lifecycle including RSVP, waitlists, guest check-in, Google Maps venue URL, approved notifications, gallery permissions, feedback and recaps.
7. Build curated introductions and Ask & Offer, with explicit consent for private contact exchange.
8. Add communication drafts, approval workflows, audit trail, email provider and official WhatsApp integration. Standard WhatsApp Business APIs do **not** provide unrestricted control over large existing WhatsApp groups. No scraping or unofficial APIs.
9. Add Sponsor CRM, invoices, optional membership payments, and analytics after validation.

## Ethics and production content

- Every bundled photograph is a **concept / AI-generated visual**, not verified HSR event documentation.
- Member testimonials are fictional **placeholders**; replace only with authorized member quotes and portraits.
- Placeholder events have no confirmed dates, locations or RSVP capability.
- Sample admin metrics and profiles are not real analytics or actual users.
- Do not present an interface control as operational until there is a backend/API and authorization policy.
- Super Admin route is publicly demo-accessible now: production must gate it with real secure authentication + role policies **server-side**.
- Do not embed API keys/secrets into client bundles. `.env.example` contains only placeholders.
- Add appropriate privacy disclosures, DPDP Act compliance work, permissioned photo and recording handling, and a consent ledger before importing members.

## Quality definition

A release is only ready when these are true:
- Correct visual language, responsive accessibility, no hydration/build failures.
- Stable typed APIs and data model, server-side auth/RLS and role checks.
- New member signup and existing member account claim tested with duplicate edge cases.
- No private member data leaked in public founder search or sponsor views.
- RSVP and email/WhatsApp communications require authorized opt-ins.
- Payment webhooks idempotent; no paid verification badge.
- Every event, photo, quote and statistic is approved before public display.
- `docs/TESTING.md` checklist completed.

## Suggested sprint sequence

- Sprint 0: Build validation, visual QA, design token cleanup.
- Sprint 1: Supabase migrations, auth, roles, consents, account claim.
- Sprint 2: verified founder directory + introductions + Admin CRM.
- Sprint 3: event registration, organizers, check-in, galleries and communications.
- Sprint 4: Ask & Offer, mentors, speaker workflows and member referral tracking.
- Sprint 5: premium subscriptions, sponsors, chapters, security review and reporting.

**Ask for actual legal/company/leadership decisions and live service credentials only when required for implementation. Do not invent data.**
