# Supabase — Ver-0.002
Run migrations/0001_auth_foundation.sql in a **new dedicated Kahawa project** (once).
It creates profiles, an administrator allowlist, Row Level Security, restricted grants,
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
project should run administrator promotion/revocation SQL. Other directory, journal and
review tables will follow in future releases.
