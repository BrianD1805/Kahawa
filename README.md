# Kahawa — Ver-0.007 | Coffee Shop Administration

**Current deployment:** https://kahawacoffee.netlify.app  
**GitHub:** BrianD1805/Kahawa — main  
**Future production domain:** https://kahawa.blog

This release preserves the Ver-0.001 public design, app icons and PWA. It adds
email/password registration and sign-in, email confirmation and resend, password reset,
profile editing, sign-out and a protected integrated administration dashboard. Ver-0.002.1 adds a dedicated administration login using the same account credentials.
Administrators can manage listings, locations, and submissions. Journal and review management will follow. No demonstration records are inserted.

## Updating an existing Ver-0.006 deployment

1. Keep your existing Kahawa Supabase project, accounts, listings and admin roles.
2. In the existing project's SQL Editor, run the entire file
   `supabase/migrations/0004_shop_administration.sql` ONCE. It is an additive,
   transactional migration, preserving all records and slugs. Do not rerun 0001–0003.
3. Extract the full source over Program Files, retaining the hidden .git folder
   and your existing environment files. No additional environment variables.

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
git commit -m "Build Ver-0.007 - Coffee Shop Administration"
git push
```

### Directory operations
- Sign in via /admin/login. Dashboard links to Coffee shops, Add coffee shop,
  Submissions and Locations.
- Save a new shop as draft, then open it to add photos; publish once the
  location and details are verified. Draft and archived shops are excluded
  from all public directory/profile/nearby queries. Editing preserves the slug
  and photo metadata. Archiving is reversible; there is no hard-delete control.
- Enter a country, city and optional region. A matching city is reused;
  otherwise it is created as part of the same transaction. Locations allows
  adding and renaming cities (renaming affects existing listings). The ISO
  country/territory reference list remains fixed; Africa remains first.
- Latitude and longitude are required for publishing, optional for drafts
  and community submissions. Choose a point on the map or type coordinates.
- The new listing tier field defaults to basic. Premium and featured are
  administrative foundations only; no paid ranking, billing or entitlement.
- Community submissions require a confirmed account and are not listings.
  Members see their own submissions in My account > My submissions. Up to
  five suggestions per 24 hours and ten pending per account; duplicate pending
  suggestions from the same account are refused. Admin reviews, checks the
  existing directory for duplicates, edits and approves to publish, or rejects
  with an optional note. Approval and insertion are atomic; duplicate approval
  is blocked. No claim/ownership workflow or notification email yet.
- Admin photograph upload uses the public Supabase Storage bucket
  kahawa-shop-photos. JPEG, PNG and WebP only, 1.5 MB per file, up to 20 images
  per listing; external HTTPS URLs also supported. First photo is the directory
  thumbnail. Upload before publishing or after. Uploaded images are public by
  URL even before publication, so use only authorized public business photos
  and remove identifying EXIF information before uploading. Removing a photo
  removes the listing reference but does not delete the Storage object; clean
  up unused assets in Supabase Storage after verifying they are not referenced
  elsewhere. If attaching a just-uploaded object fails, the app attempts cleanup.
- The app uses the existing 30-minute signed admin session and role checks on
  every mutation. Database functions check the protected administrator allowlist
  independently; RLS guards city/photo/storage writes and submission reads.
  Direct API calls with a valid administrator JWT can exercise the database
  admin permissions without the extra app-specific grant, as with existing
  admin database access. No privileged service key is used.
- Verify public listings and Nearby after publishing. The previous on-demand
  map tile provider configuration remains unchanged. Maps load only when opened.
  The default standard OpenStreetMap raster tiles are best-effort and should be replaced by an appropriate provider before commercial scaling. Review https://operations.osmfoundation.org/policies/tiles/. Configure NEXT_PUBLIC_KAHAWA_MAP_TILE_URL and NEXT_PUBLIC_KAHAWA_MAP_ATTRIBUTION together and rebuild if switching providers. Do not use private API keys in public variables.
- No data is sent to payment services; users cannot purchase a tier.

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
- App-level reauthentication is an extra gate. Database RLS remains based on account administrator membership; it does not enforce the extra app cookie for direct Data API calls. The new database functions enforce administrator membership; the extra signed application grant applies to the app routes and actions.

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

After the initial migration succeeds, run `supabase/migrations/0002_directory_foundation.sql` and then `supabase/migrations/0003_public_directory.sql`, once each. Journal posts and ratings remain future releases.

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
0.007 removes old Kahawa caches. Account/admin pages must be used online.
The directory/profile routes are dynamic and read only published data; other public pages remain static. Public layout never exposes private identity.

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
