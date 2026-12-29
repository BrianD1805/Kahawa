> Ver-0.007: Prefer /admin/coffee-shops/new to create and publish listings through the application. The manual SQL/Table Editor guidance below is retained for existing owner workflows.

# Adding real directory content before the Admin release
The new directory starts empty unless you already have published shops.
For now, use the Supabase Table Editor as the database owner to populate real records.
The application makes no writes and publishes no sample or fabricated listings.

1. In `countries`, find the relevant two-letter country code.
2. In `cities`, add the real city/town, country code and optional region, then copy its UUID.
3. In `coffee_shops`, insert the shop using that city UUID and matching country code:
   - name, unique lowercase hyphenated slug, address, description, postcode;
   - accurate latitude and longitude (required for publishing);
   - optional contact details, currency code and IANA time zone;
   - opening_hours: multiline plain text; include any day-specific opening/closing times and closure days.
   - facilities: array of strings (e.g. Wi-Fi, Outdoor seating) only where verified.
   - status: keep `draft` until the listing is checked. Change to `published` to make it visible.
4. In `coffee_shop_photos`, insert one or more owner-approved HTTPS image URLs with
   the shop UUID, descriptive alt text, and sort_order (0 for the main photo, 1 for the next, etc).
   Only use pictures you own or have permission to display. No upload or storage bucket is created by this release.
5. Refresh /coffee-shops to browse the published listing; click through to its profile.
   Change the status to archived to remove it from public browsing and search.
