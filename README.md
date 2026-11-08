# HSR Founders Circle — Next.js / React Handoff

**An editable Next.js 16 + React 19 + TypeScript front-end prototype for HSR Founders Circle**, prepared as a complete source-code handoff for Claude or another development team.

The project carries forward the approved design: original HSR logo asset, red/white/charcoal palette, DM Sans, custom editorial homepage, controlled motion, featured event slider, founder gallery, testimonial concepts, founder discovery, Ask & Offer, recurring programs, founder stories, free/premium membership, member onboarding, member portal and Super Admin preview.

> **Status:** front-end/UI prototype with fictional demo data. Not a production membership platform. Google sign-in (Auth.js) with members stored in Hostinger MySQL now protects `/member` and `/admin` — see `docs/AUTH_SETUP.md` and `DEPLOY_HOSTINGER.md`. No verified profiles, WhatsApp/email sending, AI-generation API, payments, or actual event reservations are connected. Concept photographs are AI-generated; all testimonial text is placeholder. Read `CLAUDE.md` before implementing live features.

## Quick start

Prerequisites: Node.js **20.9+** (Node.js 22 LTS recommended), npm and internet access to download dependencies.

```bash
# Extract the ZIP, open a terminal in the project directory:
cd HSR_Founders_Circle_Claude_Handoff
npm install
npm run dev
```

Open **http://localhost:3000**.

Copy `.env.example` to `.env.local` and fill in the Google and MySQL values, then create the tables with `npm run db:migrate`.

To production-build after installing dependencies:

```bash
npm test
npm run test:db     # needs the DB_* database
npm run typecheck
npm run lint
npm run build
npm run start
```

> The ZIP contains **source, configs and local image assets**, not `node_modules` or a compiled `.next` build. Its TypeScript/TSX files have passed syntax parsing, and local image references were verified. A full `next build` was **not verified in this sandbox** because npm dependency installation timed out. Run the commands above on your machine or in Claude's development environment.

## Pages included

| Route | Purpose |
| --- | --- |
| `/` | Homepage with event slider, founder discovery, gallery, spotlight, event archive, Ask & Offer, programs, testimonials, story and membership |
| `/about` | Circle story, values and organizer placeholders |
| `/join` | New member registration + existing member account-claim **preview** |
| `/founders` | Founder discovery and networking concept |
| `/events` | Upcoming-format and archive event concepts, filter and details modal |
| `/gallery` | Filterable gallery and larger image viewing |
| `/programs` | Circle Breakfast, Founder Hot Seat, After Hours, etc. |
| `/membership` | Free vs Premium, founder verification separation |
| `/partners` | Sponsor/partner offer pages |
| `/resources` | Resource library categories and mentoring/speaker plans |
| `/login` | Google sign-in (Auth.js) |
| `/member` | Member dashboard concept, intros, Ask & Offer and profile — requires sign-in |
| `/admin` | Super Admin dashboard concept: membership CRM, events, communications and sponsors — requires the `super_admin` role |

## Architecture at a glance

- `app/` — Next.js App Router pages and application CSS.
- `components/` — reusable and interactive React components.
- `lib/content.ts` — single source for illustrative UI content; replace this with CMS/database content when approved.
- `public/assets/` — the bundled red HSR logo and locally served WebP images.
- `reference-html/` — prior approved **HTML/CSS/JS** multipage reference for visual comparison. **Not production app code.**
- `docs/` — roadmap, database proposal, API/integration boundaries and testing checklist.
- `CLAUDE.md` — specific execution priorities and acceptance criteria for Claude.

## Design tokens

- Typeface: **DM Sans** (loaded from Google Fonts when online, with system fallback).
- Primary brand color: `#F43138` (approximation; verify exact brand red with approved source artwork).
- Charcoal: `#252326`; white: `#FFFFFF`; paper: `#FBFAF8`.
- Icons: `lucide-react` (consistent outlined stroke icons).
- Motion: gentle reveal, hover and carousel transitions with `prefers-reduced-motion` handling.

## Current limitations

This is an interactive UX prototype, not a connected SaaS. Buttons that demo approvals/messages/intros only update browser session state or show a note. Do not market hypothetical dates as confirmed events, fictional testimonials as actual endorsements, or AI photo concepts as authentic HSR meeting photography.

### Recommended next work

1. Confirm logo, exact brand tokens, copy, current WhatsApp/community record ownership and leadership sign-off.
2. ~~Real authentication~~ (done: Google sign-in + Hostinger MySQL). Next: OTP-based account claims for existing members and an admin CRM for approvals.
3. Introduce founder verification and a consent ledger, then build event registration, invitations and communications safely.
4. Build the data-backed admin workflow; integrate official WhatsApp Business Platform/email only with opt-in.
5. Replace demo photographs, event dates and testimonials with verified, consented community content.
6. Add payment plans, sponsorship CRM and multi-city administration in stages.

See `docs/ROADMAP.md` for priorities.
