# Deploying HSR Founders Circle to Hostinger (Node.js web app)

The site now has Google sign-in, so it must run as a **Node.js web app**
(Hostinger Business / Cloud web hosting, or a VPS). A plain static upload to `public_html`
no longer works: `/login`, `/member`, `/admin` and `/auth/*` need the Next.js server.

Verified locally on 2026-11-08: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` pass.

## 1. Before deploying

Finish `docs/AUTH_SETUP.md` steps 1–3 and add your live domain to:
- Google OAuth client → Authorized JavaScript origins: `https://YOUR-DOMAIN`
- Supabase → Authentication → URL Configuration → Site URL `https://YOUR-DOMAIN`
  and Redirect URL `https://YOUR-DOMAIN/auth/callback`

## 2. Create the app in hPanel

1. hPanel → **Websites** → **Add website** → **Node.js Apps**.
2. Source: **Import Git repository** (recommended — every push redeploys) or **Upload files**
   (a zip of this folder without `node_modules`, `.next` and `.env.local`).
3. Build settings:
   - Framework: **Next.js**
   - Node.js version: **22.x** (minimum 20.9)
   - Install command: `npm install`
   - Build command: `npm run build`
   - Start command: `npm start`
4. **Environment variables** (add all three before the first build — `NEXT_PUBLIC_*` values are baked in at build time):

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://YOUR-DOMAIN` |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://ldiahajbzhyrritlwqtc.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the `sb_publishable_…` key from Supabase → Project Settings → API Keys |

   These are public values by design. Never add the Supabase **secret** / service-role key with a `NEXT_PUBLIC_` prefix.
5. Deploy, then connect the domain under the app's **Domains** settings. SSL is issued automatically.

## 3. After deploying

- Open `https://YOUR-DOMAIN/login` and sign in with Google.
- Make yourself Super Admin (`docs/AUTH_SETUP.md` step 4), then check `/admin` opens.
- Sign in with a second Google account and confirm `/admin` shows "Admin access only".

## On a Hostinger VPS instead

```bash
# inside the project folder on the VPS, with a .env.local holding the three variables above
npm ci
npm run build
npx pm2 start npm --name hsrfc -- start      # serves on port 3000
npx pm2 save
```
Point Nginx (or the VPS panel's reverse proxy) at `http://127.0.0.1:3000` and enable SSL.

## Still a prototype

The design pages still use AI concept photos, placeholder testimonials and sample numbers
(see `CLAUDE.md`). `app/layout.tsx` keeps `robots: { index: false }` until leadership approves launch.
