-- Kahawa Ver-0.007 — apply once after 0003.
begin;

alter table public.coffee_shops add column listing_tier text not null default 'basic'
  check (listing_tier in ('basic','premium','featured'));

create table public.shop_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references auth.users(id) on delete set null,
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 20000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  shop_id uuid references public.coffee_shops(id) on delete set null,
  review_note text not null default '' check (char_length(review_note) <= 500),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index shop_submissions_owner_idx on public.shop_submissions(submitted_by,created_at desc);
create index shop_submissions_queue_idx on public.shop_submissions(status,created_at desc);
alter table public.shop_submissions enable row level security;
revoke all on public.shop_submissions from public, anon, authenticated;
grant select on public.shop_submissions to authenticated;
create policy submissions_read on public.shop_submissions for select to authenticated
  using (submitted_by = (select auth.uid()) or (select public.is_admin()));

-- Only the allowlisted, bounded form fields may be submitted.
create function public.check_kahawa_listing(p jsonb) returns void
language plpgsql set search_path = '' as $$
declare k text; n integer; lat double precision; lon double precision;
begin
  if p is null or jsonb_typeof(p) <> 'object' or octet_length(p::text) > 20000
    or p - array['name','country_code','city','region','description','address','postcode','latitude','longitude','website_url','phone','currency_code','time_zone','opening_hours','facilities'] <> '{}'::jsonb
    then raise exception 'Invalid listing details' using errcode='22023'; end if;
  for k,n in select * from (values ('name',160),('country_code',2),('city',120),('region',120),('description',5000),('address',500),('postcode',32),('website_url',2048),('phone',80),('currency_code',3),('time_zone',100),('opening_hours',1500),('facilities',2500)) as limits(k,n)
  loop
    if p ? k and (jsonb_typeof(p->k) <> 'string' or char_length(p->>k)>n)
      then raise exception 'Invalid listing field: %',k using errcode='22023'; end if;
  end loop;
  if coalesce(char_length(btrim(p->>'name')),0)<1 or coalesce(char_length(btrim(p->>'city')),0)<1
    or not exists(select 1 from public.countries where code=p->>'country_code')
    or (coalesce(p->>'website_url','') <> '' and p->>'website_url' !~* '^https?://[^[:space:]@]+$')
    or (coalesce(p->>'currency_code','') <> '' and p->>'currency_code' !~ '^[A-Z]{3}$')
    then raise exception 'Name, country, city or website is invalid' using errcode='22023'; end if;
  lat := (p->>'latitude')::double precision; lon := (p->>'longitude')::double precision;
  if (lat is null) <> (lon is null) or (lat is not null and not (lat between -90 and 90 and lon between -180 and 180))
    then raise exception 'Invalid coordinates' using errcode='22023'; end if;
  if cardinality(string_to_array(coalesce(p->>'facilities',''), ',')) > 30
    then raise exception 'Too many facilities' using errcode='22023'; end if;
end; $$;
revoke all on function public.check_kahawa_listing(jsonb) from public, anon, authenticated;

create function public.submit_kahawa_shop(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  if auth.uid() is null or not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null)
    then raise exception 'Confirmed account required' using errcode='42501'; end if;
  perform public.check_kahawa_listing(p);
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 707));
  if (select count(*) from public.shop_submissions where submitted_by=auth.uid() and created_at>now()-interval '24 hours')>=5
    or (select count(*) from public.shop_submissions where submitted_by=auth.uid() and status='pending')>=10
    then raise exception 'Submission limit reached' using errcode='22023'; end if;
  if exists(select 1 from public.shop_submissions where submitted_by=auth.uid() and status='pending'
    and lower(btrim(payload->>'name'))=lower(btrim(p->>'name'))
    and lower(btrim(payload->>'city'))=lower(btrim(p->>'city')) and payload->>'country_code'=p->>'country_code')
    then raise exception 'Already pending' using errcode='23505'; end if;
  insert into public.shop_submissions(submitted_by,payload) values(auth.uid(),p) returning id into result;
  return result;
end; $$;

-- All listing writes are atomic; existing public slugs and photo records survive edits.
create function public.admin_save_kahawa_shop(p jsonb, p_status text, p_tier text,
  p_shop uuid default null, p_submission uuid default null, p_expected timestamptz default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare c uuid; result uuid; current_stamp timestamptz; s_slug text; s_status text;
begin
  if not public.is_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  perform public.check_kahawa_listing(p);
  if p_status is null or p_status not in ('draft','published','archived') or p_tier is null or p_tier not in ('basic','premium','featured')
    or (p_status='published' and (p->>'latitude' is null or p->>'longitude' is null))
    then raise exception 'Invalid status, tier or missing coordinates' using errcode='22023'; end if;
  if p_submission is not null then
    select status into s_status from public.shop_submissions where id=p_submission for update;
    if s_status is distinct from 'pending' or p_shop is not null or p_status<>'published'
      then raise exception 'Submission already reviewed or not publishable' using errcode='22023'; end if;
  end if;
  if p_shop is not null then
    select updated_at into current_stamp from public.coffee_shops where id=p_shop for update;
    if not found or current_stamp is distinct from p_expected
      then raise exception 'Listing changed; refresh before saving' using errcode='40001'; end if;
  end if;
  insert into public.cities(country_code,name,region) values(p->>'country_code',btrim(p->>'city'),btrim(coalesce(p->>'region',''))) on conflict do nothing;
  select id into strict c from public.cities where country_code=p->>'country_code'
    and lower(btrim(name))=lower(btrim(p->>'city')) and lower(btrim(region))=lower(btrim(coalesce(p->>'region','')));
  if p_shop is null then
    s_slug := coalesce(nullif(trim(both '-' from left(regexp_replace(lower(p->>'name'),'[^a-z0-9]+','-','g'),120)),''),'coffee-shop') || '-' || replace(gen_random_uuid()::text,'-','');
    insert into public.coffee_shops(country_code,city_id,name,slug) values(p->>'country_code',c,btrim(p->>'name'),s_slug) returning id into p_shop;
  end if;
  update public.coffee_shops set country_code=p->>'country_code',city_id=c,name=btrim(p->>'name'),
    description=coalesce(p->>'description',''),address=coalesce(p->>'address',''),postcode=nullif(p->>'postcode',''),
    latitude=(p->>'latitude')::double precision,longitude=(p->>'longitude')::double precision,
    website_url=nullif(p->>'website_url',''),phone=nullif(p->>'phone',''),currency_code=nullif(p->>'currency_code',''),
    time_zone=nullif(p->>'time_zone',''),opening_hours=coalesce(p->>'opening_hours',''),
    facilities=case when btrim(coalesce(p->>'facilities',''))='' then '{}'::text[] else string_to_array(p->>'facilities',',') end,
    status=p_status,listing_tier=p_tier where id=p_shop returning id into result;
  if p_submission is not null then
    update public.shop_submissions set status='approved',shop_id=result,reviewed_at=now() where id=p_submission;
  end if;
  return result;
end; $$;

create function public.admin_reject_kahawa_submission(p_id uuid,p_note text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  update public.shop_submissions set status='rejected',review_note=left(coalesce(p_note,''),500),reviewed_at=now()
    where id=p_id and status='pending';
  if not found then raise exception 'Submission already reviewed' using errcode='22023'; end if;
end; $$;

-- City maintenance and photo metadata are limited to administrators by RLS.
grant insert(country_code,name,region), update(name,region) on public.cities to authenticated;
create policy cities_admin_insert on public.cities for insert to authenticated with check ((select public.is_admin()));
create policy cities_admin_update on public.cities for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant delete, update(alt_text,sort_order) on public.coffee_shop_photos to authenticated;
create policy photos_admin_update on public.coffee_shop_photos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy photos_admin_delete on public.coffee_shop_photos for delete to authenticated using ((select public.is_admin()));

create function public.admin_add_kahawa_photo(p_shop uuid,p_url text,p_alt text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare result uuid; next_order integer;
begin
  if not public.is_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  perform id from public.coffee_shops where id=p_shop for update;
  if not found then raise exception 'Shop not found' using errcode='22023'; end if;
  if (select count(*) from public.coffee_shop_photos where shop_id=p_shop)>=20
    then raise exception 'Photo limit reached' using errcode='22023'; end if;
  select coalesce(max(sort_order),-1)+1 into next_order from public.coffee_shop_photos where shop_id=p_shop;
  insert into public.coffee_shop_photos(shop_id,image_url,alt_text,sort_order)
    values(p_shop,p_url,coalesce(p_alt,''),next_order) returning id into result;
  return result;
end; $$;

revoke all on function public.submit_kahawa_shop(jsonb), public.admin_save_kahawa_shop(jsonb,text,text,uuid,uuid,timestamptz),
  public.admin_reject_kahawa_submission(uuid,text), public.admin_add_kahawa_photo(uuid,text,text) from public,anon,authenticated;
grant execute on function public.submit_kahawa_shop(jsonb), public.admin_save_kahawa_shop(jsonb,text,text,uuid,uuid,timestamptz),
  public.admin_reject_kahawa_submission(uuid,text), public.admin_add_kahawa_photo(uuid,text,text) to authenticated;

-- Public display photographs only; administrators are the only uploaders.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('kahawa-shop-photos','kahawa-shop-photos',true,1500000,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy kahawa_photo_upload on storage.objects for insert to authenticated
  with check (bucket_id='kahawa-shop-photos' and (select public.is_admin()));
create policy kahawa_photo_storage_read on storage.objects for select to authenticated
  using (bucket_id='kahawa-shop-photos' and (select public.is_admin()));
create policy kahawa_photo_storage_delete on storage.objects for delete to authenticated
  using (bucket_id='kahawa-shop-photos' and (select public.is_admin()));

notify pgrst,'reload schema';
commit;
