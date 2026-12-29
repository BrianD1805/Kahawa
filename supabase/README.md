# Supabase — Ver-0.007
On an existing Ver-0.006 database, run ONLY migrations/0004_shop_administration.sql once. On a new project run 0001–0004 in order, once each.
Migration 0001 creates profiles, an administrator allowlist, Row Level Security, restricted grants,
an is_admin() RPC and an auth.users insert trigger. Active accounts get profiles automatically.
No service-role or secret key is needed by the application.

After your own account is registered and email is confirmed, use the SQL editor
as the database owner to grant administrator access (replace the placeholder with your exact email):

```sql
insert into public.admin_users (user_id)
select id from auth.users
where lower(email) = lower('YOUR_CONFIRMED_EMAIL')
  and email_confirmed_at is not null
on conflict (user_id) do nothing;
```

Then sign in to Kahawa and open /admin. To revoke the role, run the following as database owner:

```sql
delete from public.admin_users
where user_id in (
  select id from auth.users where lower(email) = lower('YOUR_CONFIRMED_EMAIL')
);
```

There is intentionally no browser-accessible role mutation. Only the owner of the Supabase
project should run administrator promotion/revocation SQL. Directory tables are installed by 0002. Journal and review tables follow later.


## Directory foundation (0002)

Run the entire migration in one new SQL Editor query; it creates PostGIS in
the `extensions` schema (if already installed there it is reused). If an existing
PostGIS installation is in another schema, the transaction stops rather than
moving it. Do not move extensions or reset the database to force the migration.

The app uses the existing publishable key; only the owner can change directory rows
in this release. The `africa_priority` flag is a configurable editorial priority:
60 country/territory entries are marked, 249 entries worldwide.
A shop's city and country must match; a draft can omit both coordinates but publishing
requires both. Do not insert private staff/contact notes in the public listing fields.
All distance queries use the stored shop coordinates and return straight-line metres.

Run `directory-smoke-test.sql` optionally after the migration (with SQL Editor owner
access). It verifies PostGIS distance/radius, read-only access and visibility, and
rolls back test entries. If it errors, stop and inspect the error before proceeding.


## Public coffee shop directory (0003)
Run 0003 in a single new SQL Editor query after 0002. Adds opening-hours text,
facilities, and a photo table; all existing records remain intact. Adds literal,
bounded directory search and profile functions. Public listing queries are published-only
even for an admin identity. Public or authenticated API writes remain disabled.
See directory-entry-template.md for adding verified records using the Table Editor.
No new bucket or environment variable is required.

## Coffee Near Me (Ver-0.006)
No new migration. Existing RPC nearby_coffee_shops from 0002 is used as-is.
Coordinates are sent as POST inputs only and no records are inserted or updated.
For a non-mutating readiness check, run:

```sql
select * from public.nearby_coffee_shops(-1.2864, 36.8172, 5, 10);
```

Zero rows is valid if no published coffee shops exist near the test point.


## Coffee Shop Administration (Ver-0.007)
Run migration 0004 once in the existing database. It creates the submission
queue, role-guarded atomic mutations, basic/premium/featured tiers and the
kahawa-shop-photos Storage bucket/policies. Existing records and roles remain
unchanged. No seed coffee shops are inserted. Users must confirm their account
before posting; only administrators can create/edit/publish/approve listings.
The bucket holds public display images only; file paths are publicly accessible
by URL, even for draft shops. Do not upload confidential images.
