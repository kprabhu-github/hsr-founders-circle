# HSR Founders Circle — V6 Multipage HTML review

This replaces the old resources tab with **six actual HTML pages**, each with a browser URL, unique title, editorial layout and menu entry:

- `resources/index.html` — Resources overview
- `resources/startup-news.html` — Startup News
- `resources/blogs.html` — Blogs
- `resources/investors.html` — Investors
- `resources/mentors.html` — Mentors
- `resources/speakers.html` — Speakers

The rest of the approved site remains in `index.html` (homepage, member onboarding with OTP/photo UI previews, member portal, events, gallery, testimonials, and admin demo). All pages share `styles.css`, `app.js`, and the image folder.

## Preview

Extract the ZIP then open `index.html` in Chrome, or run in the extracted folder:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 and use Resources in the header. Individual links are http://localhost:8000/resources/blogs.html etc.

## Status

This is a front-end review prototype, not connected to a database, email, WhatsApp or news publishing service. Images are concept placeholders, not photographs of real HSR events. Article titles are ideas; no real article publication, confirmed investor, mentor or speaker is claimed. Submission forms only show local UI feedback.

## Next.js plan

Each page will become its own App Router route, e.g., `/resources/blogs` and `/resources/mentors`, with reusable layout and page components.
