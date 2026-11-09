# Circle Connect: Find Your Next Customer — build plan

Source: `~/Downloads/CIRCLE_CONNECT_HANDOVER.md` (v1.0, 9 Nov 2026). The three companion files it references (`API_AND_STATE_CONTRACT.md`, `DATABASE_ADDENDUM.sql`, `ACCEPTANCE_TESTS.md`) were **not** provided, so the data model, API and tests below are derived from the handover itself.

## What the repo actually has (audit, 9 Nov 2026)

| Handover assumes | Reality | Consequence |
|---|---|---|
| Supabase / Postgres, RLS | **MySQL** (Hostinger), `mysql2`, numbered SQL migrations in `db/migrations`, `npm run db:migrate` | Authorization lives in server code (no RLS). JSON column instead of JSONB. No triggers (shared hosting). |
| `member_accounts`, `organizations`, `member_profiles`, `introduction_requests`, `consent_log`, `audit_events` | Only `chapters`, `member_accounts`, `roles`, `member_roles`, `mentor_applications`, `mentorship_requests`, `resource_submissions` exist | Must create consent, audit and introduction tables. No duplicate member system: everything keys off `member_accounts.id`. |
| Real auth | **Yes**: Google sign-in (Auth.js JWT), `requireMember()`, status re-read from DB per request, `isSuperAdmin()`; `AUTH_DEV_BYPASS` for local only | Reuse as is. Add Circle Connect operator roles to `roles`. |
| Events system with registration, waitlist, check-in | Events are **static data** (`lib/events`), no RSVP tables | Link programs to events by slug; don't build a booking system. |
| Email / WhatsApp provider | **None configured** | All notifications are **in-app only** in MVP. Nothing is sent externally. |
| Production database | Vercel production has **no DB or Google env vars** | The module works locally against the local MySQL; in production it shows "not available yet" until DB + Google are configured. |

Local DB: `localhost`, migrations 001–003 applied, 1 member. Safe to add `004`.

## Scope: the MVP pilot path (Sprints 0–3, with Sprint 4 controls built in)

### 1. Public
- `/programs/circle-connect`: program story, how it works (Diagnose → Prepare → Match → Consent → Connect → Follow up → Learn), the three tracks, what we will/won't do, First 10 Customers Circle (4-week outline, marked as a pilot, "10 customers not promised"), FAQ, CTA. No fictional outcomes or stats.
- Homepage section `CIRCLE CONNECT`: "Finding customers? Start with the right conversations." 3-step visual, dark charcoal/red, CTAs "Find customer connections" → `/member/customer-growth` and "Explore the program".
- Programs page card linking to it.

### 2. Member (`requireMember`, own data only)
- `/member/customer-growth`: dashboard cards — My growth goal, Profile readiness (checklist with what's missing), Recommended next steps, My introduction requests, Invitations for me (if opted in as buyer/connector), My progress.
- `/member/customer-growth/intake`: Typeform-style assessment, 1–2 questions per screen, progress bar, back/next, hints, validation, **autosave draft to the server**, review screen, submit. All 12 core fields + branching for B2B / D2C / services / marketplace / manufacturing. Nothing revenue-like or confidential is required.
- Brief + readiness shown after submit (rule-based checklist → `needs_clarity` / `ready_for_guidance` / `introduction_ready`, with reasons). No AI.
- `/member/customer-growth/preferences`: "Can you help others?" opt-ins per purpose (potential buyer / connector / GTM mentor / channel partner), industries and topics, monthly cap, pause/mute. Off by default. Withdrawal stops future matching immediately.
- `/member/customer-growth/connections`: request an introduction **only from operator-suggested candidates** (founders never browse the pool), invitations addressed to me (Accept / Decline / Ask for clarification / Mute), and contact shown **only after acceptance**, with the recipient's explicit "share my email" consent.
- `/member/customer-growth/progress`: log conversation scheduled/completed and voluntary outcomes (relevant? spoke? helpful 1–5? next step? opportunity? sale — self-reported).

### 3. Admin (`/admin/customer-growth`, server-checked roles)
- Roles: `super_admin` (all), new `connect_lead` and `connect_matchmaker` (chapter-scopable via existing `member_roles.scope_chapter_id`).
- Queue: searchable, paginated, filters (stage, model, readiness, status, age, assignee). KPIs: active requests, pending triage, intro-ready founders, awaiting recipient, acceptance rate, completed conversations, follow-ups due, feedback completion.
- Case page: assessment (versioned), readiness override with required reason, assign owner, request clarification, notes, **eligible candidates** with rule-based tiers (`high` / `possible` / `not_suitable`) and a human-readable reason per candidate, invite recipient (operator edits the minimal invitation text), close with reason, full timeline.
- Eligibility filters before any ranking: recipient opted in for that purpose, active account, not paused/muted, under frequency cap (default 2 pending per recipient per 30 days, configurable), no mutual block, not the same member, no open intro for the same pair.

### 4. Introduction state machine (shared, server-enforced)
`draft → submitted → under_review → awaiting_recipient → (clarification_requested ↔ awaiting_recipient) → accepted | declined | expired | withdrawn → intro_sent → conversation_scheduled → conversation_completed → closed`.
- Allowed transitions and *who* may make each one live in `lib/circle-connect/states.ts`; every mutation re-derives the actor from the session, checks role/ownership, runs in a transaction and writes an audit row. Clients never send member IDs, roles, eligibility or consent state.
- Expiry: invitations older than the window (14 days default) become `expired` on read/admin sweep — never silently accepted.

### 5. Data (`db/migrations/004_circle_connect.sql`)
`growth_profiles` (one per member: answers JSON, schema version, status draft/submitted/needs_update/archived, readiness + reasons, visibility), `growth_assessment_versions` (history on each submit), `connect_preferences` (opt-ins per purpose, industries, topics, cap, paused_at), `connect_intro_requests` (founder, recipient, purpose, ask, status, owner, expires_at, contact_shared_at), `connect_match_candidates` (operator suggestions + reasons + tier), `connect_outcomes` (per party, voluntary), `connect_blocks`, `consent_log` (purpose, policy version, granted/withdrawn), `audit_events` (actor, action, entity, before/after summary). UUID `VARCHAR(36)`, UTC, explicit enums, no triggers.

### Explicitly not in MVP (per handover P1/P2, or blocked)
Email/WhatsApp sending (no provider), AI summaries or AI ranking, mentor booking/slots (reuse existing `/mentorship` requests), program cohort billing and Premium entitlements (no plans exist yet), external buyer network, CRM integrations.

## Order of work
1. Migration 004 + types/enums/state machine + validation (pure, unit-tested).
2. Data layer with transactions + audit; DB integration tests (`npm run test:db`) for success and refusal paths.
3. Intake (autosave/resume/submit) → brief/readiness → member dashboard.
4. Preferences/opt-in → admin queue + case + candidates → invitation → recipient decision → contact reveal.
5. Outcomes/progress, KPIs.
6. Public page + homepage section + nav.
7. Abuse tests from §12 (wrong owner, unauthorized `accepted`, chapter scope, frequency cap, withdrawn consent, suspended member), typecheck/lint/build, browser checks at 1440/768/390, keyboard + reduced motion.

## Needs a leadership decision (I'll use the defaults in brackets)
- Invitation expiry window [14 days]; per-recipient cap [2 pending / 30 days]; founder cap [3 open requests].
- Contact exchange after acceptance [both members' sign-in email shown in-app, only after the recipient ticks "share my email"].
- Who can be a matchmaker [Super Admins now; `connect_lead` / `connect_matchmaker` grantable by script].

## Status
- [x] Plan approved (9 Nov 2026)
- [x] Built: migration 004, pure logic, data layer, member pages, admin pages, public page, homepage section, nav

## Review (9 Nov 2026)

**Routes:** `/programs/circle-connect` (public), `/member/customer-growth` (+ `/intake`, `/connections`, `/preferences`), `/admin/customer-growth` (+ `/requests/[id]`). Homepage section after "Find your people"; nav entry under Events; link from the member portal and `/admin`.

**Code:** `lib/circle-connect/` — `assessment.ts` (questions, branching, cleaning, validation, readiness, brief), `states.ts` (who may move each status), `matching.ts` (hard filters + explained tiers), `db.ts` (transactions, audit, consent ledger), `access.ts` (operator roles + chapter scope), `profiles.ts`, `intros.ts`, `admin.ts`. Server actions in `app/member/customer-growth/actions.ts` and `app/admin/customer-growth/actions.ts` (rate-limited, session-derived identity).

**Verified:**
- `npm run typecheck`, `npm run lint`, `npm run build` (356 pages).
- `npm test`: 129 pass (11 new pure tests). `npm run test:db`: 147 pass, including 6 new Circle Connect DB tests covering the full path and the §12 abuse cases: using someone else's suggestion, accepting before an invite, the founder accepting for the recipient, a chapter-scoped operator reaching another chapter, frequency cap, expiry, withdrawn consent, blocks, a suspended member, readiness override without a reason, the decline reason staying private, and no identity or contact before acceptance.
- Browser, local MySQL, dev sign-in bypass: assessment (validation, B2B branch, autosave, review, submit) → readiness → helper opt-in → admin queue/KPIs → case → explained candidate → suggest → founder request (name hidden, consent enforced) → operator invitation → recipient accept (share-email required) → contact shown both sides → conversation done → feedback. 390px checks on wizard and public page.

**Not done / known limits:**
- Production has no database or Google sign-in, so member/admin Circle Connect pages show "not available yet" there. Public page and homepage section work everywhere.
- No email/WhatsApp (no provider): invitations and contact sharing are in-app only.
- `/member/customer-growth/progress` from the handover is folded into the dashboard's "My progress" card and the connections page.
- Mentor slots, cohort enrolment and event linking beyond page links aren't built (events are static; mentoring uses existing `/mentorship`).
- A helper can be suggested once per founder per purpose (unique key) — intended anti-spam, revisit after the pilot.
- Rate limiter is in-memory (one server); move to the DB/Redis before running several instances.
- Granting `connect_lead` / `connect_matchmaker` needs SQL or a script; there's no role-management UI.
- DPDP notice/consent copy needs legal review before real members use it.
