# Illustrations

The site uses **original** hand-drawn line illustrations made for the Circle, in [components/Illustration.tsx](../components/Illustration.tsx).
They are not taken from any illustration pack. The DrawInk Startup pack was a style reference only, and nothing from it is in this repo.

## Palette

| Part | Colour | How it's set |
|---|---|---|
| Outlines and dark fills | Charcoal `--ink` | `currentColor` (`.illo` sets `color: var(--ink)`) |
| One accent per drawing | Circle red `--red` | `.r` → `var(--illo-accent)` |
| Background blob | Blush `--soft` | `.s` |
| Light fills | White | `.w` |

To retint every drawing, change `--illo-accent` or `color` on `.illo`.

All drawings are decorative (`aria-hidden`). Each fades in once, and not at all with reduced motion.

## Drawings

`conversation`, `circle`, `videoCall`, `mentor`, `pitch`, `badge`, `calendar`, `gallery`, `growth`, `documents`, `tools`, `news`, `writing`, `shield`, `lost`, `wave`, `microphone`.

## Where they appear

| Place | Drawing |
|---|---|
| Events: no upcoming or past events | calendar |
| Founders empty state | circle |
| Gallery empty state | gallery |
| Blog category empty state | writing |
| 404 | lost |
| /circles header | circle |
| /membership header | badge |
| /programs header | calendar |
| /programs/pitch-ready header | pitch |
| /mentorship/get-a-mentor header | videoCall |
| /mentorship/become-a-mentor header | mentor |
| /resources header | conversation |
| /resources/funding header | growth |
| /resources/investors header | pitch |
| /resources/government-support header | documents |
| /resources/templates header | documents |
| /resources/tools header | tools |
| /resources/speakers header | microphone |
| /resources/startup-news header | news |
| /resources/blogs header | writing |
| /join | conversation |
| /login | wave |
| /privacy | shield |
| /account-unavailable and /admin "access only" | shield |

## How to use it

- **Page header:** add `has-art` to `.page-heading` and put `<Illustration name="…" className="heading-art" />` last. On desktop it sits on the right; on phones it moves above the eyebrow.
- **Resources pages:** pass `art="…"` to `ResourceHero`.
- **Empty states:** pass `art="…"` to `EmptyState`.

## Possible next placements

These have not been done yet:

- The dark "Your next step" band. It needs a light-ink version of each drawing.
- Form success states.
- Member dashboard empty panels.
- Home: Find Your Circle (`videoCall`) and Ask & Offer.
