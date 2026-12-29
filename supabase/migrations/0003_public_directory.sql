-- Kahawa Ver-0.005 — Coffee Shop Directory
-- Run once AFTER 0002_directory_foundation.sql in the existing Kahawa project.
begin;

alter table public.coffee_shops
  add column opening_hours text not null default ''
    check (char_length(opening_hours) <= 1500),
  add column facilities text[] not null default '{}'
    check (
      cardinality(facilities) <= 30
      and array_position(facilities, null) is null
      and char_length(facilities::text) <= 2500
    );

create table public.coffee_shop_photos (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.coffee_shops(id) on delete cascade,
  image_url text not null check (
    char_length(image_url) <= 2048
    and image_url ~ '^https://[^[:space:]]+$'
  ),
  alt_text text not null default '' check (char_length(alt_text) <= 180),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  unique (shop_id, sort_order)
);

alter table public.coffee_shop_photos enable row level security;
revoke all on table public.coffee_shop_photos from public, anon, authenticated;
grant select on table public.coffee_shop_photos to anon, authenticated;
create policy photos_public_read on public.coffee_shop_photos
  for select to anon, authenticated
  using (exists (
    select 1 from public.coffee_shops s
    where s.id = shop_id and s.status = 'published'
  ));
create policy photos_admin_read on public.coffee_shop_photos
  for select to authenticated using ((select public.is_admin()));

-- All filters are literal, not wildcard or SQL expressions.
-- Fetch one extra row for next-page detection, with bounded pagination.
create function public.search_coffee_shops(
  p_name text default '',
  p_country text default '',
  p_city text default '',
  p_offset integer default 0,
  p_limit integer default 13
)
returns table (
  id uuid, slug text, name text, city_name text, country_name text,
  country_code text, description text, photo_url text, photo_alt text
)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if p_name is null or char_length(p_name) > 120
    or p_city is null or char_length(p_city) > 120
    or p_country is null or (p_country <> '' and p_country !~ '^[A-Z]{2}$')
    or p_offset is null or not (p_offset between 0 and 12000)
    or p_limit is null or not (p_limit between 1 and 25) then
    raise exception using errcode = '22023', message = 'Invalid directory filters or pagination.';
  end if;
  return query
    select s.id, s.slug, s.name, c.name, co.name, co.code,
      left(s.description, 240), p.image_url, p.alt_text
    from public.coffee_shops s
    join public.cities c on c.id = s.city_id and c.country_code = s.country_code
    join public.countries co on co.code = s.country_code
    left join lateral (
      select f.image_url, f.alt_text from public.coffee_shop_photos f
      where f.shop_id = s.id order by f.sort_order limit 1
    ) p on true
    where s.status = 'published'
      and (p_country = '' or co.code = p_country)
      and (btrim(p_name) = '' or strpos(lower(s.name), lower(btrim(p_name))) > 0)
      and (btrim(p_city) = '' or strpos(lower(c.name), lower(btrim(p_city))) > 0)
    order by co.africa_priority desc, lower(s.name), s.id
    offset p_offset limit p_limit;
end;
$$;

-- Explicit published-only profile, even if called with an administrator's token.
create function public.get_coffee_shop_profile(p_slug text)
returns table (
  id uuid, slug text, name text, city_name text, region text,
  country_name text, country_code text, description text, address text,
  postcode text, latitude double precision, longitude double precision,
  website_url text, phone text, currency_code text, time_zone text,
  opening_hours text, facilities text[], photos jsonb
)
language sql stable security invoker set search_path = '' as $$
  select s.id, s.slug, s.name, c.name, c.region, co.name, co.code,
    s.description, s.address, s.postcode, s.latitude, s.longitude,
    s.website_url, s.phone, s.currency_code, s.time_zone,
    s.opening_hours, s.facilities,
    coalesce((
      select jsonb_agg(jsonb_build_object('url', f.image_url, 'alt', f.alt_text)
                       order by f.sort_order)
      from (
        select p.image_url, p.alt_text, p.sort_order
        from public.coffee_shop_photos p where p.shop_id = s.id
        order by p.sort_order limit 20
      ) f
    ), '[]'::jsonb)
  from public.coffee_shops s
  join public.cities c on c.id = s.city_id and c.country_code = s.country_code
  join public.countries co on co.code = s.country_code
  where s.status = 'published' and s.slug = p_slug
    and char_length(p_slug) between 1 and 160;
$$;

revoke all on function public.search_coffee_shops(text,text,text,integer,integer)
  from public, anon, authenticated;
grant execute on function public.search_coffee_shops(text,text,text,integer,integer)
  to anon, authenticated;
revoke all on function public.get_coffee_shop_profile(text)
  from public, anon, authenticated;
grant execute on function public.get_coffee_shop_profile(text)
  to anon, authenticated;

notify pgrst, 'reload schema';
commit;
