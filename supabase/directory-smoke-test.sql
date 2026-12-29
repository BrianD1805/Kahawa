-- OPTIONAL verification after installing 0002. Run in SQL Editor as database owner.
-- Uses synthetic fixtures only, and rolls back ALL changes on success.
-- If any assertion raises an error, the transaction is aborted; no fixtures commit.
begin;
insert into public.cities (id, country_code, name, region)
values ('c0040000-0000-4000-8000-000000000001', 'KE', 'Kahawa QA test city', 'Synthetic fixture');
insert into public.coffee_shops (country_code, city_id, name, slug, latitude, longitude, status)
values
 ('KE','c0040000-0000-4000-8000-000000000001','QA near','kahawa-qa-004-near',-1.280,36.820,'published'),
 ('KE','c0040000-0000-4000-8000-000000000001','QA further','kahawa-qa-004-further',-1.300,36.820,'published'),
 ('KE','c0040000-0000-4000-8000-000000000001','QA outside','kahawa-qa-004-outside',-1.850,36.820,'published'),
 ('KE','c0040000-0000-4000-8000-000000000001','QA draft','kahawa-qa-004-draft',-1.281,36.820,'draft'),
 ('KE','c0040000-0000-4000-8000-000000000001','QA archived','kahawa-qa-004-archived',-1.282,36.820,'archived');

do $$
begin
  if (select count(*) from public.countries) < 249
    or not exists (select 1 from public.countries where code='KE' and africa_priority)
    or not exists (select 1 from public.countries where code='GB' and not africa_priority) then
    raise exception 'Country reference data is incomplete';
  end if;
  begin
    insert into public.coffee_shops (country_code, city_id, name, slug)
      values ('GB','c0040000-0000-4000-8000-000000000001','QA wrong country','kahawa-qa-004-invalid');
    raise exception 'Mismatching country was accepted';
  exception when foreign_key_violation then null;
  end;
  begin
    insert into public.coffee_shops (country_code, city_id, name, slug, status)
      values ('KE','c0040000-0000-4000-8000-000000000001','QA missing location','kahawa-qa-004-missing','published');
    raise exception 'Published shop without coordinates was accepted';
  exception when check_violation then null;
  end;
end;
$$;

set local role anon;
do $$
declare
  hits text[];
  distances double precision[];
begin
  if (select count(*) from public.coffee_shops where slug like 'kahawa-qa-004-%') <> 3 then
    raise exception 'Anonymous role can see hidden rows or cannot see published rows';
  end if;
  select array_agg(r.slug order by r.distance_m), array_agg(r.distance_m order by r.distance_m)
    into hits, distances
  from public.nearby_coffee_shops(-1.280,36.820,5,100) r
  where r.slug like 'kahawa-qa-004-%';
  if hits is distinct from array['kahawa-qa-004-near','kahawa-qa-004-further']
    or distances[1] > 1 or distances[2] not between 2000 and 2500 then
    raise exception 'Radius, distance ordering or published filter failed';
  end if;
  begin
    perform * from public.nearby_coffee_shops(91,36,5,10);
    raise exception 'Invalid latitude was accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform * from public.nearby_coffee_shops(-1,36,251,10);
    raise exception 'Invalid radius was accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform * from public.nearby_coffee_shops(-1,36,5,101);
    raise exception 'Invalid limit was accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    update public.coffee_shops set name='Unauthorized' where slug='kahawa-qa-004-near';
    raise exception 'Anonymous update was permitted';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

-- A regular authenticated member (synthetic subject, not a real account).
set local role authenticated;
select set_config('request.jwt.claim.sub','c0040000-0000-4000-8000-000000000099',true);
select set_config('request.jwt.claims','{"sub":"c0040000-0000-4000-8000-000000000099","role":"authenticated"}',true);
do $$
begin
  if (select count(*) from public.coffee_shops where slug like 'kahawa-qa-004-%') <> 3 then
    raise exception 'Regular member visibility is incorrect';
  end if;
  begin
    update public.coffee_shops set name='Unauthorized' where slug='kahawa-qa-004-near';
    raise exception 'Member write was permitted';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

-- If an existing administrator exists, test their role without persisting changes.
do $$
declare admin_id uuid;
begin
  select user_id into admin_id from public.admin_users limit 1;
  if admin_id is not null then
    perform set_config('request.jwt.claim.sub',admin_id::text,true);
    perform set_config('request.jwt.claims',json_build_object('sub',admin_id,'role','authenticated')::text,true);
  end if;
end;
$$;
set local role authenticated;
do $$
begin
  if public.is_admin() then
    if (select count(*) from public.coffee_shops where slug like 'kahawa-qa-004-%') <> 5 then
      raise exception 'Admin cannot inspect all directory statuses';
    end if;
    if exists (select 1 from public.nearby_coffee_shops(-1.28,36.82,5,100)
      where slug in ('kahawa-qa-004-draft','kahawa-qa-004-archived')) then
      raise exception 'Nearby RPC returned unpublished entries for admin';
    end if;
    begin
      update public.coffee_shops set name='Unauthorized' where slug='kahawa-qa-004-near';
      raise exception 'Admin write was permitted in this read-only release';
    exception when insufficient_privilege then null;
    end;
  end if;
end;
$$;
reset role;
rollback;
select 'PASS: Directory foundation smoke checks (synthetic fixtures rolled back)' as result;
