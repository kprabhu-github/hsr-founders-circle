# Open errors: Founder Circle live site

Live problems found after pushing the events and AI release to `main` (`a826ab0`, 11 Nov 2026 IST).
Each entry says what we saw, what it means, and what fixes it. Delete an entry once it's fixed and checked.

---

## 1. The new release isn't deployed on Hostinger

**Seen (checked 11 Nov 2026, ~00:10 IST):**
- `https://foundercircle.org.in/api/health` → `{"app":"ok","database":"ok","googleSignIn":false,"migrations":5}`
- New routes return 404: `/events.ics`, `/llms.txt`, `/ask`, `/api/cron/events`, `/email/unsubscribe`, `/checkin/…`
- `/events` is served from the old prerendered cache (`x-nextjs-cache: HIT`, `x-nextjs-prerender: 1`); the new page is dynamic.
- The domain is served by Hostinger (`platform: hostinger`, `server: hcdn`), so the push reached the right host's repo but no new build is live.

**Likely cause:** GitHub auto-deploy is off for the app, or the redeploy failed or is still building.

**Fix:**
1. hPanel → the Node.js app → **Deployments**. The newest deployment should be commit `a826ab0`.
2. If none: click **Redeploy** (or turn on auto-deploy from GitHub in the app's settings).
3. If it failed: open its build log and copy the first error here.
4. Run the database migrations (error 2) **before** redeploying, so the new code finds its tables.

**Check when fixed:** `/llms.txt` returns 200 and `/api/health` shows `"migrations":10`.

---

## 2. Migrations 006 to 010 aren't on the live database

**Seen:**
- `/api/health` counts rows in `schema_migrations` on the database the live site uses: **5** (expected 10 after the run).
- So the phpMyAdmin run either went to a different database or stopped at an error.

**Fix:**
1. hPanel → the Node.js app → environment variables: note `DB_NAME`.
2. phpMyAdmin → select **that** database on the left → SQL tab:
   `SELECT filename FROM schema_migrations ORDER BY filename;`
3. If only `001`–`005`: paste `db/phpmyadmin-apply-006-010.sql` (whole file) with that database selected → **Go**.
   If some of `006`–`010` are already listed, don't rerun the file: note which ones and where it stopped.
4. If phpMyAdmin shows an error, copy it here. Everything before the error stays applied.

**Check when fixed:** `/api/health` → `"migrations":10`.

---

## 3. Remote MySQL from the dev machine is refused

**Seen:** `npm run hostinger:migrate` (and a read-only check) fail with
`Access denied for user 'u630199661_fcuser'@'49.205.202.242' (using password: YES)`,
even after adding `49.205.202.242` under **Databases → Remote MySQL**.
The values in `.env.hostinger` are well-formed (no quotes or spaces).

**Likely cause:** the password in `.env.hostinger` no longer matches the database user (it was reset in hPanel), or the Remote MySQL entry was added to a different database.

**Fix:** set a new database password in hPanel (**Databases → Management**, letters and digits only; `$` breaks it), then update it in **both** `.env.hostinger` (this machine) and the app's environment variables in hPanel, and redeploy. Never paste it into chat.

**Workaround in use:** `db/phpmyadmin-apply-006-010.sql` (run in phpMyAdmin, error 2).

---

## 4. Google sign-in looks unconfigured on the live site

**Seen:** `/api/health` → `"googleSignIn": false`. That flag is true only when `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `NEXTAUTH_SECRET` are all set.

**Effect:** members and organizers can't sign in on the live site, so the member portal, registration and all admin pages are unusable.

**Fix:** set all three in the app's environment variables in hPanel (plus `NEXTAUTH_URL=https://foundercircle.org.in`), check the Google OAuth client allows `https://foundercircle.org.in/api/auth/callback/google`, then redeploy.

**Check when fixed:** `/api/health` → `"googleSignIn": true`, and signing in with Google works.
