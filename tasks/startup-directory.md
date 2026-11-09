# Startup directory (Premium) — notes

Built 9 Nov 2026 from three Conquest application exports ('24, '25, '26), which the owner confirmed founders gave written consent for.

## Decisions (owner, 9 Nov 2026)
- Premium sees company details plus founder names and LinkedIn. Never stored: emails, phones, gender, MRR, burn, valuation, funding amounts, pitch decks, demo links, patents.
- Premium is granted by Super Admins (no payments yet; ₹2,999/yr is still a hypothesis).
- Free members see a teaser: totals, sector and city breakdowns, redacted sample cards. No names or profile links reach their browser.

## What's where
- `db/migrations/005_startup_directory.sql`: startups, founders, import batches (with consent basis + file SHA-256), change requests, member_plans.
- `lib/startups/xlsx.ts` (dependency-free .xlsx reader), `normalize.ts` (three layouts → one record; fixes Excel-mangled team sizes, cities, stages, models; strips emails/phones typed into answers), `store.ts` (upsert by normalised name), `directory.ts` (queries, facets, change requests, visibility).
- `lib/plans.ts`, `lib/plans-rules.ts`: Premium access (Super Admins get staff access).
- `scripts/import-startups.ts` → `npm run db:import-startups -- [--dry-run] --consent "<basis>" <files>`.
- Pages: `/member/startups`, `/member/startups/[slug]`, `/admin/startups`.

## Local import result
3,316 unique startups (1,402 from '24; 1,220 new + 197 updated from '25; 694 new + 165 updated from '26), 5,500+ founders. Incomplete registrations skipped. Rescan after import: 0 emails, 0 phone numbers left in text.

## Before production
- Record where the signed consent is kept and re-run the import with that in `--consent` (the local batches say "LOCAL TEST IMPORT").
- Production needs a database (Hostinger), Google sign-in and `npm run db:migrate`.
- The 2026 file has no website column, so '26-only startups have no website link.
- Rate limits are in memory (one server); move to the database before running several instances.
- Razorpay, once the price is approved.
