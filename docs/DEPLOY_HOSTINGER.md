# Deploying to Hostinger (Business / Cloud, Node.js web app)

Runs the Next.js app and its MySQL database on the same Hostinger account, on Hostinger's
temporary address for now. About 45 minutes. hPanel menu names can differ slightly between plans.

**Rule of thumb:** secrets (database password, Google secret, NEXTAUTH_SECRET, API keys) go
only into hPanel and your local `.env.hostinger`. Never into the code, GitHub or chat.

---

## 1. Create the app (gets you the temporary address)

1. hPanel → **Websites → Add website → Node.js web app** (or **Deploy a web app**).
2. Choose **Import from GitHub**, connect your GitHub account, pick **kprabhu-github/hsr-founders-circle**, branch **main**.
3. Framework: **Next.js**. Node version: **22.x** (the app needs 20.9 or newer).
4. Commands, if asked: install `npm ci` · build `npm run build` · start `npm start`.
5. Pick the **temporary domain** Hostinger offers (something like `xxxx.hostingersite.com`). Write it down as **`SITE`** (with `https://`, no trailing slash).
6. Don't deploy yet if it lets you wait. If it deploys straight away, that's fine: it just won't reach a database until step 3.

## 2. Create the database

1. hPanel → **Databases → MySQL Databases** → create a database and user. Use a long random password.
2. Write down the **database name**, **user** and **password** (Hostinger prefixes them, e.g. `u123456789_blr`).

## 3. Add the app's environment variables

In the app's **Environment variables** (or **Settings → Environment**), add:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `SITE` |
| `NEXTAUTH_URL` | `SITE` |
| `NEXTAUTH_SECRET` | a new random value: run `openssl rand -base64 32` on your Mac |
| `GOOGLE_CLIENT_ID` | from Google Cloud (step 5) |
| `GOOGLE_CLIENT_SECRET` | from Google Cloud (step 5) |
| `DB_HOST` | `localhost` (same server). If the health check says *unreachable*, try `127.0.0.1` |
| `DB_PORT` | `3306` |
| `DB_USER` / `DB_PASS` / `DB_NAME` | from step 2 |
| `ANTHROPIC_API_KEY` | optional: turns on the AI tools |

Do **not** add `AUTH_DEV_BYPASS`, `DEV_ALLOWED_ORIGINS` or `NEXT_PUBLIC_SHOW_PREVIEW_CONTENT`.
`NEXT_PUBLIC_SITE_URL` is baked in at build time: change it → redeploy.

## 4. Create the tables (from your Mac)

The setup scripts run from your Mac, so the spreadsheets never go on the server.

1. hPanel → **Databases → Remote MySQL** → add **your current IP** (search "what is my IP") for this database. Note the **remote host** it shows (e.g. `srvXXXX.hstgr.io`).
2. In the project folder:
   ```bash
   cp .env.hostinger.example .env.hostinger
   ```
   Fill in `DB_HOST` (the **remote** host), user, password and name. This file is git-ignored.
3. Check, create the tables, check again:
   ```bash
   npm run hostinger:check
   npm run hostinger:migrate
   npm run hostinger:check
   ```
   Expect `5 applied, 0 pending`.

## 5. Google sign-in

Google Cloud Console → **APIs & Services → Credentials** → your OAuth client (see `docs/AUTH_SETUP.md`):
- **Authorised JavaScript origins:** add `SITE`
- **Authorised redirect URIs:** add `SITE/api/auth/callback/google`

Put the client ID and secret into step 3's variables if you haven't.

## 6. Deploy and check

1. Deploy (or redeploy) the app in hPanel.
2. Open `SITE/api/health`. You want:
   ```json
   {"app":"ok","database":"ok","googleSignIn":true,"migrations":5}
   ```
3. Open `SITE`, click **Log in**, sign in with Google.

## 7. Make yourself Super Admin

After signing in once on the live site:
```bash
npm run hostinger:make-admin -- your-google-email@gmail.com
```
Then `SITE/admin` should open.

## 8. Import the startup directory

Use the real consent wording, including **where the signed consent forms are kept**:
```bash
npm run hostinger:import-startups -- --dry-run "<path to '24.xlsx>" "<'25.xlsx>" "<'26.xlsx>"
npm run hostinger:import-startups -- --consent "Founders gave written consent on <date> to list company details, founder names and LinkedIn for HSR Founders Circle members. Signed forms kept at <location>." "<'24.xlsx>" "<'25.xlsx>" "<'26.xlsx>"
```
Check `SITE/admin/startups` → **Imports**, then grant yourself or others Premium there.

## 9. Lock it down

- hPanel → **Remote MySQL** → **remove your IP** (add it again next time you run a script).
- Keep `.env.hostinger` on your Mac only.

---

## Afterwards

- **Updates:** pushes to `main` redeploy on Hostinger if GitHub auto-deploy is on in the app's settings. New database changes still need `npm run hostinger:migrate` (with Remote MySQL allowed).
- **Vercel** also deploys on every push. Once Hostinger is working, decide whether to keep Vercel as a preview or disconnect it, so there's one live site.
- **Real domain later:** point it at Hostinger, then update `NEXT_PUBLIC_SITE_URL`, `NEXTAUTH_URL` and the Google origins/redirect, and redeploy.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `/api/health` → `"database":"unreachable"` | Check **Runtime logs**: `ER_ACCESS_DENIED_ERROR` = wrong password, `ER_NO_SUCH_TABLE` = login works, tables missing. Use a letters-and-digits DB password (`openssl rand -hex 16`): Next.js expands `$` in env values, so a password with `$` silently breaks. Then try `DB_HOST` `localhost` ↔ `127.0.0.1` |
| Can't run `hostinger:migrate` from your Mac | Create the tables without Remote MySQL: build one SQL file from `db/migrations/*.sql` (plus a `schema_migrations` insert per file), then hPanel → Databases → **Enter phpMyAdmin** → Import. hPanel's own "Import database" button creates a *new* database, so don't use it for this |
| Environment variable change has no effect | Edits only apply after **Apply changes**, which starts a new deploy: check a new row appears under Deployments |
| `"googleSignIn":false` | One of `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET` is missing |
| Google says `redirect_uri_mismatch` | The redirect URI must be exactly `SITE/api/auth/callback/google` |
| `hostinger:check` times out | Remote MySQL doesn't allow your current IP, or `DB_HOST` is `localhost` instead of the remote host |
| Build fails / runs out of memory | Redeploy once; if it repeats, the plan's build resources are too small (Cloud plans have more) |
| Pages say "not available yet" | The app can't see `DB_*` variables: re-check step 3 and redeploy |
