# Google sign-in setup (Auth.js + Hostinger MySQL)

Login runs inside the Next.js app with **Auth.js** (`next-auth`), and members live in your
**Hostinger MySQL** database. Google sign-in starts working once the steps below are done.

## 1. Create a Google OAuth client (Google Cloud Console)

1. Go to <https://console.cloud.google.com/> and create (or pick) a project, e.g. "HSR Founders Circle".
2. **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding):
   - User type **External**, app name **HSR Founders Circle**, support email, logo (optional).
   - Authorized domains: your own domain (e.g. `hsrfounderscircle.in`).
   - Scopes: the defaults `openid`, `email`, `profile` are enough.
   - While in "Testing" status only listed test users can sign in. Click **Publish app** before launch.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `http://localhost:3000`
     - `https://YOUR-DOMAIN`
   - Authorized redirect URIs (exactly these):
     - `http://localhost:3000/api/auth/callback/google`
     - `https://YOUR-DOMAIN/api/auth/callback/google`
4. Copy the **Client ID** and **Client secret**. Keep the secret private — not in chat, email or Git.

## 2. Put the settings where the app can read them

| Variable | Local: `.env.local` | Hostinger: hPanel → Node.js app → Environment variables |
| --- | --- | --- |
| `GOOGLE_CLIENT_ID` | from step 1 | same |
| `GOOGLE_CLIENT_SECRET` | from step 1 | same |
| `NEXTAUTH_URL` | `http://localhost:3000` | `https://YOUR-DOMAIN` |
| `NEXTAUTH_SECRET` | already generated in `.env.local` | a **different** value: `openssl rand -base64 32` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | local Docker DB (already set) | your Hostinger MySQL details (see `DEPLOY_HOSTINGER.md`) |

`NEXTAUTH_SECRET` encrypts the login cookies. If it leaks, replace it (everyone is signed out).

## 3. Make yourself the first Super Admin

Sign in once at `/login` with your Google account, then either:

- from your computer (with the `DB_*` values pointing at that database):
  ```bash
  npm run db:make-admin -- you@example.com
  ```
- or in Hostinger **phpMyAdmin → SQL** (replace the email):
  ```sql
  INSERT INTO member_roles (id, member_id, role_slug)
  SELECT UUID(), id, 'super_admin' FROM member_accounts
  WHERE email_normalized = 'you@example.com';
  ```

After that, `/admin` opens for you. Everyone else who signs in is a member in `application`
status and sees "Admin access only" on `/admin`.

## How it works (for developers)

| Piece | File |
| --- | --- |
| Tables (members, roles, chapters) | `db/migrations/001_members_roles.sql` — apply with `npm run db:migrate` |
| MySQL connection pool | `lib/db.ts` |
| Member queries (all parameterized) | `lib/members.ts` |
| Auth.js config: Google only, verified emails only, JWT sessions | `lib/auth/options.ts` |
| Auth.js endpoints (`/api/auth/*`) | `app/api/auth/[...nextauth]/route.ts` |
| Server-side member/admin checks | `lib/auth/session.ts` (used by `app/member`, `app/admin`) |
| Redirect signed-out visitors away from `/member`, `/admin` | `proxy.ts` |
| Open-redirect guard for `?next=` | `lib/auth/safe-redirect.ts` |

Rules enforced on the server:

- Members are keyed by Google's stable account id (`sub`), never by email, so a changed or
  recycled address can't take over someone else's account.
- First sign-in creates a member in status `application`. It never grants verification, Premium or admin.
- Member status and roles are read from MySQL on every protected request, so a suspension or
  role change applies immediately (no waiting for the 30-day session to expire).
- Suspended or closed members are sent to `/account-unavailable`, even if they are admins.
- Only one active grant per member/role (revoked grants are kept for history); Super Admin is always global.

Tests: `npm test` (no database needed) and `npm run test:db` (uses the `DB_*` database).
