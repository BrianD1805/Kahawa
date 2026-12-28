# Kahawa — Ver-0.002 | Supabase, Authentication & Administration Foundation

**Current deployment:** https://kahawacoffee.netlify.app  
**GitHub:** BrianD1805/Kahawa — main  
**Future production domain:** https://kahawa.blog

This release preserves the Ver-0.001 public design, app icons and PWA. It adds
email/password registration and sign-in, email confirmation and resend, password reset,
profile editing, sign-out and a protected integrated administration dashboard.
An admin can see member count and recent profile display names, but cannot
publish a coffee shop, review or article yet. No demo reviews or users are inserted.

## Update workflow
Extract the ZIP directly over your existing Kahawa Program Files directory,
preserving its hidden .git folder. The project ships with its npm lockfile.
Do not initialise Git again or replace .git. No local testing is required.

After configuring the dedicated Supabase project and Netlify variables below:
```bat
git add .
git commit -m "Build Ver-0.002 - Supabase Authentication and Administration Foundation"
git push
```
Netlify will build from GitHub. Verify the deployed footer shows Ver-0.002.
Do not connect kahawa.blog yet.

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

No coffee-shop, blog-post or ratings tables are installed yet; those are upcoming releases.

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
key. No database password, secret key, JWT secret, or Resend API key is used here.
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

Sign in, open My account, and choose Open administration (or visit /admin).
Only designated admins can access dashboard. The role check is server-side and
there is no public role mutation. Revocation SQL is in supabase/README.md.

## Security and PWA
All credentialed routes use server-side clients and HttpOnly cookies, with
session refresh in Next.js proxy. Account and admin access check the verified
Supabase user, and admin requests check the RLS-backed role through is_admin().
Auth routes are dynamic, excluded from search indexing and private/no-store.
The PWA caches only explicitly public pages and public assets; cache version
0.002 removes old Kahawa caches. Account/admin pages must be used online.
Public pages remain static, and their layout does not expose private identity.

## Deployed acceptance checks
- Homepage and existing public navigation remain unchanged.
- Register; confirmation arrives; unconfirmed email cannot sign in.
- Sign in; change display name; refresh; confirm persistence.
- Password reset and sign-out work.
- Regular member cannot open /admin or read/update other profiles.
- Admin can open dashboard and see profile count and recent names.
- PWA continues to install and cache only public content.

## Future domain migration
On launch, update the Supabase Site URL, allowed redirects and Netlify AUTH_SITE_URL
to https://kahawa.blog before enabling public registrations. Rebuild.
