# Build and verification status — 2026-11-09

Checked locally on Node 24.13.0 with Next.js 16.4.5, on the `chore/code-health` branch (based on `main` at `cb14897`).

## Passing

| Check | Command | Result |
| --- | --- | --- |
| Types | `npm run typecheck` | No errors |
| Lint | `npm run lint` | No errors, no warnings |
| Unit tests | `npm test` | 73 of 73 pass |
| Production build | `npm run build` | Compiles successfully |

## Not covered by these checks

- **Database tests.** `npm run test:db` runs the integration tests against a real MySQL database and needs the `DB_*` variables in `.env.local`. Run it against staging before deploying (see `docs/PENDING.md`).
- **Continuous integration.** The GitHub repo has no automated checks yet, so these results only hold for the commit they were run on.
- **Live services.** Google sign-in, email, WhatsApp, payments and the AI and Reddit founder tools need real credentials and aren't exercised here.
- **Visual QA.** Run the 1440px / 768px / 390px, keyboard and reduced-motion checks in `docs/TESTING.md` before each release.

## Images

Content images use `next/image`, so photos are resized and lazy-loaded automatically. The gallery's full-size photo viewer deliberately keeps a plain `<img>`: it sizes itself to each photo's own dimensions, which `next/image` needs to know in advance.

Today's placeholder images in `public/assets` are small (most under 400px wide), so they look soft on large and high-density screens. Real event photos should be uploaded at least 1600px wide; `next/image` will serve smaller versions where they fit.
