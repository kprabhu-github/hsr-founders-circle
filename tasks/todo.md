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
