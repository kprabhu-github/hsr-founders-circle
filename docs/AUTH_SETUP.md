# Google sign-in setup (Supabase Auth)

The code is done. Google sign-in starts working once these three things are configured.
Only someone with access to the Circle's Google Cloud and Supabase accounts can do them.

Supabase project: **hsr-founders-circle** (`ldiahajbzhyrritlwqtc`, region Mumbai / ap-south-1).

## 1. Create a Google OAuth client (Google Cloud Console)

1. Go to <https://console.cloud.google.com/> and create (or pick) a project, e.g. "HSR Founders Circle".
2. **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding):
   - User type **External**, app name **HSR Founders Circle**, support email, logo (optional).
   - Authorized domains: `supabase.co` and your own domain (e.g. `hsrfounderscircle.in`).
   - Scopes: the defaults `openid`, `email`, `profile` are enough. Do not add sensitive scopes.
   - While in "Testing" status only listed test users can sign in. Click **Publish app** before launch.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `http://localhost:3000`
     - `https://YOUR-DOMAIN` (the Hostinger domain, once known)
   - Authorized redirect URIs (exactly this one — it is Supabase's, not the app's):
     - `https://ldiahajbzhyrritlwqtc.supabase.co/auth/v1/callback`
4. Copy the **Client ID** and **Client secret**. Keep the secret private — do not paste it into chat, email or Git.

## 2. Turn on Google in Supabase

Supabase dashboard → project **hsr-founders-circle** → **Authentication → Sign In / Providers → Google**:
enable it, paste the Client ID and Client secret, save.

On the same page, **turn off the Email provider** (email + password sign-up). The site only offers
Google, and leaving email sign-up open lets anyone create unverified accounts directly against the API.
Turn it back on later only when email/OTP account claiming is built.

## 3. Tell Supabase which URLs may receive users after sign-in

**Authentication → URL Configuration**:

- **Site URL:** `https://YOUR-DOMAIN` (use `http://localhost:3000` until the domain is live)
- **Redirect URLs** (add each):
  - `http://localhost:3000/auth/callback`
  - `https://YOUR-DOMAIN/auth/callback`

Without these entries Supabase refuses to send people back to the site.

## 4. Make yourself the first Super Admin

Sign in once at `/login` with your Google account, then run this in Supabase → **SQL Editor**
(replace the email):

```sql
insert into public.member_roles (member_id, role_slug)
select id, 'super_admin' from public.member_accounts
where email_normalized = lower('you@example.com');
```

After that, `/admin` opens for you. Everyone else who signs in is a member in `application` status
and sees "Admin access only" on `/admin`.

## How it works (for developers)

| Piece | File |
| --- | --- |
| Tables, roles, RLS policies, sign-up trigger | `supabase/migrations/20261108000001_auth_members_roles.sql` |
| "Continue with Google" button | `components/GoogleSignInButton.tsx` |
| Sign-in page (`/login`) | `app/login/page.tsx` |
| OAuth code exchange (`/auth/callback`) | `app/auth/callback/route.ts` |
| Sign-out (POST `/auth/signout`) | `app/auth/signout/route.ts` |
| Session refresh + redirect of signed-out visitors | `proxy.ts` |
| Server-side member/admin checks | `lib/auth/session.ts` (used by `app/member` and `app/admin`) |
| Open-redirect guard for `?next=` | `lib/auth/safe-redirect.ts` (tests: `npm test`) |

Rules enforced in the database, not just in the UI:

- Signing in creates a `member_accounts` row in status `application`. It never grants verification, Premium or admin.
- Members can read only their own account and roles, and can change only their `full_name`.
- Only `super_admin` can see all accounts, assign roles or manage chapters.
- Admin status changes (approve/suspend) need a server-side admin action — planned for the Admin CRM sprint.
