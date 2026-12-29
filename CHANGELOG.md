# Kahawa release history

## Ver-0.007 — Coffee Shop Administration
- Admin listing creation, editing, draft/publish/archive, city management, map coordinates and photo uploads.
- Confirmed-member submissions, private tracking, admin review/approve or reject; transactional approval and limits.
- Basic, premium and featured database tiers; no payments or promotion yet.
- Additive migration 0004, administrator-only mutations and public-photo bucket; no new environment variables.

## Ver-0.006 — Coffee Near Me
- Permission-based device location, manual map location, adjustable radius and worldwide distance sorting through existing PostGIS RPC.
- List/map views, map marker selection, directions from listings, homepage and navigation entry, and PWA shortcut.
- Anonymous read-only uncached POST, no application location storage, no new migration or required environment variables.
- Leaflet map loads on demand; OSM attribution, configurable tile provider and offline/error fallbacks.

## Ver-0.005 — Coffee Shop Directory
- Published-only, Africa-first public directory with country/city/name search, clear filters and pagination.
- Individual shop profile with gallery, description, address, hours, facilities and contact information.
- Additive migration for photograph records and listing metadata; anonymous public reads and existing member/admin security preserved.
- Dynamic directory pages with honest empty/unavailable states, restricted offline fallback, new admin readiness indicator, and updated release version.

## Ver-0.004 — Database Foundation
- Additive Supabase migration: 249 ISO country/territory entries, Africa-first priority, cities, coffee shops, location validation and listing statuses.
- PostGIS geography, GiST index and bounded published-only nearby RPC. No visitor location persistence or GPS UI.
- Existing role checks and member data preserved; public published reads, admin read-only diagnostics, no API writes.
- Updated admin status panel, deployment instructions, migration verification SQL and release cache.

## Ver-0.003 — PWA Manifest & Installation
- Dedicated installation page, homepage and footer entry points, mobile navigation, device-specific instructions and native prompt support.
- Stable standalone manifest, existing launcher icons, app shortcuts and offline public-page caching.
- User-controlled update/reload, offline status and public offline navigation. Private/authenticated routes and submissions remain network-only.
- No database, authentication, admin security or environment changes.

## Ver-0.002.2 — Global Comfortaa Typography
- Global Comfortaa typography, including logo, headings, public and admin interfaces; preserve homepage italic serif coffee word.
- Self-hosted variable font subsets, OFL license, offline font cache and responsive typography adjustments.
- No changes to Supabase, authentication or administration security.

## Ver-0.002.1 — Dedicated Administration Login
- Added /admin/login using the existing Supabase account email and password.
- Isolated admin and member session cookies. Added a server-signed 30-minute absolute admin grant, bound to user and session, and live administrator role checks.
- Separate admin sign-out. Required ADMIN_SESSION_SECRET; administration fails closed without it. No new database migration.

## Ver-0.002 — Supabase, Authentication & Administration Foundation (28 December 2026)
- Added Supabase SSR authentication with confirmation and resend, recovery, protected profile pages and sign-out.
- Added database migration for member profiles and a restricted administrator allowlist with RLS.
- Added integrated admin dashboard and member read-only statistics.
- Kept public design and PWA; bumped cache version and excluded private routes.
- Included SQL, confirmation/recovery email templates, deployment and administrator activation guide.

## Ver-0.001 — Project Foundation (24 December 2026)
- Standalone Next.js / TypeScript project for kahawa.blog.
- Responsive editorial homepage, brand mark and reusable coffee-bean visual.
- Directory, journal, submission and about routes with honest pre-launch content.
- App manifest, browser favicon, Apple touch icon, maskable and general launcher assets, install guidance and selective offline support.
- Supabase client configuration scaffold (no remote project or credentials required), Netlify deployment configuration, metadata, robots and sitemap.
- Automated foundation tests and clean build workflow; user contributions, real reviews, published articles and administration planned for future releases.
