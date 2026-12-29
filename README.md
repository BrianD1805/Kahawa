# Kahawa — Ver-0.004 | Database Foundation

**Current deployment:** https://kahawacoffee.netlify.app  
**GitHub:** BrianD1805/Kahawa — main  
**Future production domain:** https://kahawa.blog

This release preserves the Ver-0.001 public design, app icons and PWA. It adds
email/password registration and sign-in, email confirmation and resend, password reset,
profile editing, sign-out and a protected integrated administration dashboard. Ver-0.002.1 adds a dedicated administration login using the same account credentials.
An admin can see member count and recent profile display names, but cannot
publish a coffee shop, review or article yet. No demo reviews or users are inserted.

## Updating an existing Ver-0.003 deployment

1. Keep your current Kahawa Supabase project and its existing member data.
2. In its SQL Editor, open New query and paste the entire
   `supabase/migrations/0002_directory_foundation.sql`. Run once. Do not rerun
   the Ver-0.002 authentication migration, delete tables, or create a new project.
3. Optional: run `supabase/directory-smoke-test.sql` in a separate SQL Editor query.
   It tests real PostGIS distances, visibility and constraints with synthetic rows
   in a rolled-back transaction. No test cafés are retained.
4. Extract the entire source archive over Program Files, preserving the hidden
   .git directory and existing local environment files.
5. Retain all current Netlify environment variables, including ADMIN_SESSION_SECRET.
   No new variables, database password, or service/secret key are needed.

Test in Windows CMD:
```bat
npm ci
npm test
npm run typecheck
npm run build
```
If successful, commit and push:
```bat
git add .
git commit -m "Build Ver-0.004 - Database Foundation"
git push
```

After Netlify deploys, check the footer shows Ver-0.004. Open /admin, sign in
with the existing administrator account and check Coffee shop database:
249 countries and territories, 60 Africa-priority entries, zero cities/shops
on a fresh directory, and Nearby search Ready. Existing profiles remain intact.
A missing migration shows Setup required instead of breaking the admin page.

### Directory design
- Africa-first, worldwide by design; ISO 3166-1 alpha-2 reference entries
  include countries and territories. The Africa priority flag is an editorial
  grouping, not a political classification or a geographical access restriction.
- Cities support region names and country affiliation; shop coordinates use WGS84,
  international address, optional postcode, phone, currency code and time zone.
- Draft, published and archived statuses. Publishing requires valid coordinates.
  The geographical point is computed automatically; a GiST index supports radius queries.
- `nearby_coffee_shops` returns published shops only, nearest first, with straight-line
  distance in metres. Radius 0.1–250 km, 1–100 results. It does not store visitor
  coordinates in application tables; no browser GPS or map UI is added in this build.
- Public readers see published shops and reference data. Admin accounts may read all
  statuses, but all directory tables are read-only to both anonymous and authenticated
  API clients until a secure management flow is implemented in a later build.
- No coffee shops, cities, reviews or other invented content are seeded. Directory
  browsing comes in Ver-0.005; permission-based Near Me comes in Ver-0.006.

### Progressive web app
- Open /install from the homepage, mobile navigation or footer.
- Use the native prompt when the browser offers one. Device-specific manual instructions are available otherwise, including iPhone/iPad Safari and desktop Safari.
- The manifest keeps the same stable ID, start page, scope, theme, standalone display and existing Kahawa icons. Includes actual desktop and mobile app screenshots for supported installation dialogs. Supported launchers can display shortcuts to coffee shops, the journal and submissions.
- The service worker caches only public, non-personal HTML routes and shared static assets. Account, admin, login, auth, query-string/RSC requests and submissions stay online-only; no offline uploads or queued writes.
- The offline screen and public routes are warmed at installation on a best-effort basis. Offline availability depends on successful caching and browser storage.
- Updates wait until the user elects to update/reload or all older app windows are closed. Finish forms before updating; a deployment does not change database data.
- Test installation on the actual deployed HTTPS origin. Each domain is a separate app origin; if switching from Netlify to kahawa.blog, uninstall the temporary-origin app and install from kahawa.blog again.

### Administration security
- Separate Supabase SSR session-cookie namespace, scoped to /admin.
- A server-signed, HttpOnly admin grant bound to the authenticated user and Supabase session ID.
- 30-minute absolute expiry, not extended by refresh or navigation.
- Admin role checked server-side on every protected dashboard request.
- Admin sign-out removes the grant and signs out only the admin Supabase session.
- Both login paths use the same Supabase account and password; no shared admin password.
- App-level reauthentication is an extra gate. Database RLS remains based on account administrator membership; it does not enforce the extra app cookie for direct Data API calls. Future privileged database actions should add any required database-level step-up enforcement explicitly.

The initial setup below is retained as a reference for a **new** installation only. Generate a unique ADMIN_SESSION_SECRET with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and keep it in Netlify, not Git.
Do not rerun the initial migration against the existing Kahawa database.

## 1. Create the dedicated Supabase project
Create a new project named Kahawa (not a previous blog or another client's project).
Choose the closest suitable region, e.g. London if available, and a strong database
password. Store the password safely. No application DB password or service-role key is required.

## 2. Install SQL
Open Supabase SQL Editor, New query. Paste and run the entire file
`supabase/migrations/0001_auth_foundation.sql`, once on the new project.
It creates:
- profiles and the restricted admin_users allowlist;
- a trigger to create a profile automatically on signup;
- RLS; anonymous users cannot read profiles and members may update only their
  own display name. Administrators can read all profiles.
- is_admin() database-side role verification. Neither members nor administrators
  may assign admin privileges via the application. Privileges are granted only in SQL Editor.

After this initial migration succeeds, run `supabase/migrations/0002_directory_foundation.sql` once to prepare the directory. Journal posts and ratings remain future releases.

## 3. Configure Supabase Authentication
- Enable the Email provider, allow new users to register, and keep Confirm email enabled.
- Minimum password length: 10 or more (match the app's minimum of 10 characters).
- Authentication > URL Configuration: Site URL:
  https://kahawacoffee.netlify.app
- Add exact allowed redirect addresses:
  https://kahawacoffee.netlify.app/auth/confirm
  https://kahawacoffee.netlify.app/auth/callback
- Authentication email templates: replace the Confirm sign up and Reset password
  templates with `supabase/email-templates/confirm-signup.html` and
  `supabase/email-templates/reset-password.html`, respectively.
  Subjects: "Confirm your Kahawa account" and "Reset your Kahawa password".
  They use token_hash so links work across devices. Ensure the Site URL is correct.

**Email delivery:** Supabase's default SMTP is restricted and intended for development,
and may not send to addresses outside the project's authorised team or may rate-limit
delivery. For external member registration, configure custom SMTP (e.g. Resend using
your verified sender/domain), and test deliverability before launching. Do not put
SMTP credentials in Git or share them in chat. Keep public sign-up disabled if you
are not ready to receive external member registrations.

## 4. Netlify environment variables
On the existing KahawaCoffee project, open Project configuration > Environment
variables and add:
- NEXT_PUBLIC_SUPABASE_URL — project URL (https://<project-ref>.supabase.co)
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY — Supabase publishable key (sb_publishable_...)
- AUTH_SITE_URL — https://kahawacoffee.netlify.app

Set these for the production deploy context / builds and functions as applicable.
The app expects a publishable key specifically; do not use the secret/service-role
key. No database password, Supabase secret key, JWT secret, or Resend API key is used here. Add ADMIN_SESSION_SECRET as described above.
The app can deploy without configuration, but identity pages will show that
account services are not connected. A fresh deploy is necessary after adding env vars.

## 5. Register and activate your administrator
Visit https://kahawacoffee.netlify.app/register and create your own account.
Confirm via email. On successful sign-in, the user is initially a regular member.
Run this separate query in the SQL Editor, substituting your actual confirmed email:

```sql
insert into public.admin_users (user_id)
select id from auth.users
where lower(email) = lower('YOUR_CONFIRMED_EMAIL')
  and email_confirmed_at is not null
on conflict (user_id) do nothing;
```

Sign in, open My account, and choose Open administration (or visit /admin). Sign in separately on /admin/login using the same credentials.
Only designated admins can access dashboard. The role check is server-side and
there is no public role mutation. Revocation SQL is in supabase/README.md.

## Security and PWA
All credentialed routes use server-side clients and HttpOnly cookies, with
session refresh in Next.js proxy. Account and admin access check the verified
Supabase user, and admin requests check the RLS-backed role through is_admin().
Auth routes are dynamic, excluded from search indexing and private/no-store.
The PWA caches only explicitly public pages and public assets; cache version
0.004 removes old Kahawa caches. Account/admin pages must be used online.
Public pages remain static, and their layout does not expose private identity.

## Deployed acceptance checks
- Homepage and existing public navigation remain unchanged.
- Register; confirmation arrives; unconfirmed email cannot sign in.
- Sign in; change display name; refresh; confirm persistence.
- Password reset and sign-out work.
- Regular member cannot open /admin or read/update other profiles.
- Admin can open dashboard and see profile count, recent names, directory counts and nearby-search readiness.
- PWA continues to install and cache only public content.

## Typography and font assets
Comfortaa variable font (SIL OFL 1.1) is self-hosted in public/fonts, including the original license. The single italic 'coffee' in the homepage headline retains the Georgia serif treatment. All other headings, branding, body copy, controls, account/admin screens and the offline fallback use Comfortaa.

## Future domain migration
On launch, update the Supabase Site URL, allowed redirects and Netlify AUTH_SITE_URL
to https://kahawa.blog before enabling public registrations. Rebuild.
