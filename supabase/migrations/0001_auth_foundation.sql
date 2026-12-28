-- Kahawa Ver-0.002. Run ONCE on a new dedicated Supabase project.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Coffee lover'
    check (char_length(btrim(display_name)) between 2 and 80),
  created_at timestamptz not null default now()
);

-- Authority is stored separately from user-editable metadata.
create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

create policy profiles_read_self_or_admin
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select public.is_admin()));

create policy profiles_update_self
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Sign-up creates one profile. Metadata is used only for a display name.
create function public.handle_new_kahawa_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  name text := left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80);
begin
  insert into public.profiles (id, display_name)
  values (new.id, case when char_length(name) >= 2 then name else 'Coffee lover' end)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_kahawa_user() from public, anon, authenticated;

create trigger on_kahawa_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_kahawa_user();

-- Creates profiles for any users added before running this migration.
insert into public.profiles (id, display_name)
select id,
  case when char_length(left(btrim(coalesce(raw_user_meta_data ->> 'display_name','')),80)) >= 2
    then left(btrim(coalesce(raw_user_meta_data ->> 'display_name','')),80)
    else 'Coffee lover' end
from auth.users
on conflict (id) do nothing;

commit;
