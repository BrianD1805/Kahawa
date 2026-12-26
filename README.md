# Kahawa — Ver-0.001 | Project Foundation

Independent coffee discovery, coffee stories and a community bean-rating system in development. Domain: **kahawa.blog**.

This release is intentionally a foundation. The homepage, navigation, public directory/journal landing pages, submission information, about page, install experience, PWA manifest, app icons, limited public-page offline caching, metadata, sitemap and robots are implemented. Directory results, ratings, accounts, submissions, uploads and the admin editor are not live. No real coffee shop or reviews are invented. The hero is an AI-generated editorial visual, not a photo of an actual named coffee shop.

## Stack
Next.js App Router, TypeScript, React, Supabase JS (optional client scaffold), Netlify, GitHub. Package version is semver 0.0.1, with display build Ver-0.001. Requires Node.js 22 or later.

## Local installation and testing (Windows CMD)
Extract the ZIP contents directly into a new, dedicated Kahawa Program Files directory:
```bat
npm ci
npm test
npm run typecheck
npm run build
npm start
```
Open http://localhost:3000. For production PWA testing, use the built app with npm start, not npm run dev. Stop with Ctrl+C.

## GitHub
Create a new private empty repository called Kahawa under BrianD1805 (do not initialise it with a README, gitignore or licence if using the commands below). Do not reuse ZippyWeb-V2. From the extracted project folder:
```bat
git init -b main
git add .
git commit -m "Build Ver-0.001 - Project Foundation"
git remote add origin https://github.com/BrianD1805/Kahawa.git
git push -u origin main
```
If this repository already exists and has commits, clone it before integrating files; do not force push. The ZIP includes a lockfile. Never commit a .env.local file.

## Netlify
1. Add a new project from GitHub and choose BrianD1805/Kahawa, main branch.
2. Netlify should detect Next.js. The included netlify.toml specifies npm run build, .next, Node 22 and PWA worker/manifest headers. Deploy using Netlify's Next.js runtime.
3. Test the temporary Netlify URL before assigning the domain.
4. In that project's domain management, add kahawa.blog (already registered with Netlify) as the production custom domain, optionally adding www.kahawa.blog and redirecting it to the primary domain. Verify HTTPS and that no other project is using the domain before changing assignments.
5. The source has production-domain SEO links for kahawa.blog.

## Supabase
No database or secret is required for this build. A dedicated Supabase project will be used in Ver-0.002. Copy .env.example to .env.local for local use once the public project URL and publishable key are available, and add the same public environment variables in Netlify:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

The client factory in lib/supabase.ts returns null until both values are provided. It is not used to query data in this release. No privileged service-role/secret key should ever be shipped to browsers. A schema migration, auth, storage policies, RLS and role verification will be delivered when the backend is built.

## PWA
The web app manifest declares 192px, 512px and maskable 512px icons plus a separate Apple touch icon. The worker installs in production, caches a minimal offline fallback and caches eligible public pages on subsequent navigations and static assets. Authenticated/dynamic/API requests are not cached. It uses network-first for explicitly public navigation; cached pages may be stale when offline. Installation depends on browser/device support and secure origin (HTTPS, or localhost for development). iOS Safari users can use Share → Add to Home Screen. Browser installation/prompt support and real-device testing may vary. Updating the worker automatically clears previous Kahawa-version caches; bump both site and worker versions in later releases. Push notifications and offline writes are outside this build.

## Acceptance checklist
- Desktop/mobile home and mobile menu.
- Every header/footer route works; empty pages accurately communicate current status.
- Logo, café photo, favicon and standalone manifest.
- Worker registration on production/local production build.
- Revisit public routes online then test offline fallback and cached pages.
- Install on supported browser/device; test iOS Add to Home Screen separately.
- Verify HTTPS and domain after Netlify deployment.

## Next release
Ver-0.002 — Supabase schema, database policies, account authentication and role-based admin foundation.
