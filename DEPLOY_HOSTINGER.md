# Deploying HSR Founders Circle to Hostinger (Node.js app + MySQL)

Everything runs on Hostinger: the Next.js site as a **Node.js web app** and member data in
**Hostinger MySQL**. You need a plan with Node.js apps (Business / Cloud) or a VPS.

Verified locally on 2026-11-08: `npm test`, `npm run test:db` (MariaDB 10.11 and MySQL 8.4),
`npm run typecheck`, `npm run lint`, `npm run build`.

## 1. Create the MySQL database (hPanel)

1. hPanel → **Websites** → your site → **Databases → MySQL Databases**.
2. Create a database and a user (Hostinger prefixes both, e.g. `u123456789_hsrfc`). Use a long random password.
3. Note: **database name**, **username**, **password**, and the **host** shown on that page
   (usually `localhost` for an app on the same hosting account; otherwise the host/IP hPanel lists).

## 2. Create the tables

Pick one:

- **Automatic (recommended):** use `npm run db:migrate && npm run build` as the build command in step 3.
  Every deploy applies any new files in `db/migrations/` once and skips ones already applied.
- **phpMyAdmin:** hPanel → Databases → **phpMyAdmin** → select the database → **Import** →
  upload `db/migrations/001_members_roles.sql`. (Then the plain `npm run build` build command is enough,
  but you must import each future migration by hand.)

## 3. Create the Node.js app (hPanel)

1. hPanel → **Websites** → **Add website** → **Node.js Apps**.
2. Source: **Import Git repository** (recommended — each push redeploys) or **Upload files**
   (a zip of the project without `node_modules`, `.next` and `.env.local`).
3. Build settings:
   - Framework: **Next.js**
   - Node.js version: **22.x** (minimum 20.9)
   - Install command: `npm install`
   - Build command: `npm run db:migrate && npm run build`
   - Start command: `npm start`
4. **Environment variables** — add all of these before the first build:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://YOUR-DOMAIN` |
   | `NEXTAUTH_URL` | `https://YOUR-DOMAIN` |
   | `NEXTAUTH_SECRET` | a new random value: `openssl rand -base64 32` |
   | `GOOGLE_CLIENT_ID` | from Google Cloud (see `docs/AUTH_SETUP.md`) |
   | `GOOGLE_CLIENT_SECRET` | from Google Cloud |
   | `DB_HOST` | from step 1 (often `localhost`) |
   | `DB_PORT` | `3306` |
   | `DB_USER` | from step 1 |
   | `DB_PASS` | from step 1 |
   | `DB_NAME` | from step 1 |

   None of these may be committed to Git. Only `NEXT_PUBLIC_SITE_URL` is visible to browsers.
5. Deploy, then connect the domain under the app's **Domains** settings. SSL is issued automatically.
6. In Google Cloud, make sure `https://YOUR-DOMAIN/api/auth/callback/google` is an authorized redirect URI.

## 4. After deploying

1. Open `https://YOUR-DOMAIN/login` and sign in with Google.
2. Make yourself Super Admin (`docs/AUTH_SETUP.md` step 3 — the phpMyAdmin SQL is easiest).
3. Check `/admin` opens for you, and that a second Google account sees "Admin access only".

### If the build can't reach the database

Some Hostinger setups only allow DB connections from the running app, not the build step.
If `npm run db:migrate` fails during the build, switch the build command to `npm run build`
and import the migration with phpMyAdmin (step 2) instead.

### Running migrations or make-admin from your own computer

hPanel → Databases → **Remote MySQL** → add your current IP. Then put the Hostinger `DB_*`
values (with the remote host hPanel shows) in `.env.local` temporarily and run
`npm run db:migrate` or `npm run db:make-admin -- you@example.com`. Remove your IP afterwards.

## On a Hostinger VPS instead

```bash
# inside the project folder on the VPS, with a .env.local holding the variables above
npm ci
npm run db:migrate
npm run build
npx pm2 start npm --name hsrfc -- start      # serves on port 3000
npx pm2 save
```
Point Nginx (or the VPS panel's reverse proxy) at `http://127.0.0.1:3000` and enable SSL.

## What visitors see

Production builds hide every placeholder section (AI concept photos, example profiles, sample
quotes, concept events, unapproved Premium pricing). Real content goes in `lib/community.ts`:
organizers, member quotes, numbers, event photos and contact links each appear automatically
once added. To show the placeholders on a staging site, set `NEXT_PUBLIC_SHOW_PREVIEW_CONTENT=true`.

## Still a prototype

The design pages still use AI concept photos, placeholder testimonials and sample numbers
(see `CLAUDE.md`). `app/layout.tsx` keeps `robots: { index: false }` until leadership approves launch.

## Reviewing mentorship applications and requests

Until there's an admin screen for this, organizers can read submissions in Hostinger
**phpMyAdmin → SQL** (the `002_mentorship.sql` migration creates the tables automatically
on the next deploy):

```sql
-- People who want to mentor (newest first)
SELECT a.created_at, m.full_name, m.email_normalized, a.job_title, a.experience_years,
       a.expertise, a.availability, a.formats, a.linkedin_url, a.about
FROM mentor_applications a JOIN member_accounts m ON m.id = a.member_id
WHERE a.status = 'pending' ORDER BY a.created_at DESC;

-- Founders asking for a mentor (newest first)
SELECT r.created_at, m.full_name, m.email_normalized, r.topic, r.company_stage,
       r.preferred_format, r.challenge
FROM mentorship_requests r JOIN member_accounts m ON m.id = r.member_id
WHERE r.status = 'pending' ORDER BY r.created_at DESC;
```

When you've dealt with one, update its status so the member can submit again later:
`UPDATE mentor_applications SET status = 'approved' WHERE id = '…';` (or `declined`),
and `UPDATE mentorship_requests SET status = 'matched' WHERE id = '…';` (or `closed`).

## Reviewing Resources submissions (news, blog pitches, speakers, investor support)

The `003_resource_submissions.sql` migration adds one table for all four Resources forms:

```sql
SELECT s.created_at, s.kind, m.full_name, m.email_normalized, s.title, s.details, s.link_url
FROM resource_submissions s JOIN member_accounts m ON m.id = s.member_id
WHERE s.status = 'pending' ORDER BY s.kind, s.created_at DESC;
```

`kind` is `news`, `blog`, `speaker` or `investor`. Mark each one when handled —
`UPDATE resource_submissions SET status = 'accepted' WHERE id = '…';` (or `declined` / `closed`).
Members can have at most 3 open submissions of each kind at a time.
