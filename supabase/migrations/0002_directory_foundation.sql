-- Kahawa Ver-0.004 | Database Foundation
-- Apply after 0001_auth_foundation.sql. Existing member/admin data is untouched.
-- Run once in the dedicated Kahawa Supabase SQL Editor.
begin;

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
-- Never move an existing extension (other database objects may depend on it).
do $$
begin
  if not exists (
    select 1 from pg_extension e join pg_namespace n on n.oid = e.extnamespace
    where e.extname = 'postgis' and n.nspname = 'extensions'
  ) then
    raise exception 'Kahawa expects PostGIS in the extensions schema. Contact the project maintainer before proceeding.';
  end if;
end;
$$;

create table public.countries (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  africa_priority boolean not null default false
);

-- ISO 3166-1 alpha-2 country/territory codes; Africa-first display priority.
-- Reference data only; no fabricated cities, cafés or reviews.
insert into public.countries (code, name, africa_priority) values
  ('AD', 'Andorra', false),
  ('AE', 'United Arab Emirates', false),
  ('AF', 'Afghanistan', false),
  ('AG', 'Antigua and Barbuda', false),
  ('AI', 'Anguilla', false),
  ('AL', 'Albania', false),
  ('AM', 'Armenia', false),
  ('AO', 'Angola', true),
  ('AQ', 'Antarctica', false),
  ('AR', 'Argentina', false),
  ('AS', 'American Samoa', false),
  ('AT', 'Austria', false),
  ('AU', 'Australia', false),
  ('AW', 'Aruba', false),
  ('AX', 'Åland Islands', false),
  ('AZ', 'Azerbaijan', false),
  ('BA', 'Bosnia and Herzegovina', false),
  ('BB', 'Barbados', false),
  ('BD', 'Bangladesh', false),
  ('BE', 'Belgium', false),
  ('BF', 'Burkina Faso', true),
  ('BG', 'Bulgaria', false),
  ('BH', 'Bahrain', false),
  ('BI', 'Burundi', true),
  ('BJ', 'Benin', true),
  ('BL', 'Saint Barthélemy', false),
  ('BM', 'Bermuda', false),
  ('BN', 'Brunei', false),
  ('BO', 'Bolivia', false),
  ('BQ', 'Bonaire, Sint Eustatius and Saba', false),
  ('BR', 'Brazil', false),
  ('BS', 'Bahamas', false),
  ('BT', 'Bhutan', false),
  ('BV', 'Bouvet Island', false),
  ('BW', 'Botswana', true),
  ('BY', 'Belarus', false),
  ('BZ', 'Belize', false),
  ('CA', 'Canada', false),
  ('CC', 'Cocos (Keeling) Islands', false),
  ('CD', 'Democratic Republic of the Congo', true),
  ('CF', 'Central African Republic', true),
  ('CG', 'Republic of the Congo', true),
  ('CH', 'Switzerland', false),
  ('CI', 'Côte d’Ivoire', true),
  ('CK', 'Cook Islands', false),
  ('CL', 'Chile', false),
  ('CM', 'Cameroon', true),
  ('CN', 'China', false),
  ('CO', 'Colombia', false),
  ('CR', 'Costa Rica', false),
  ('CU', 'Cuba', false),
  ('CV', 'Cabo Verde', true),
  ('CW', 'Curaçao', false),
  ('CX', 'Christmas Island', false),
  ('CY', 'Cyprus', false),
  ('CZ', 'Czechia', false),
  ('DE', 'Germany', false),
  ('DJ', 'Djibouti', true),
  ('DK', 'Denmark', false),
  ('DM', 'Dominica', false),
  ('DO', 'Dominican Republic', false),
  ('DZ', 'Algeria', true),
  ('EC', 'Ecuador', false),
  ('EE', 'Estonia', false),
  ('EG', 'Egypt', true),
  ('EH', 'Western Sahara', true),
  ('ER', 'Eritrea', true),
  ('ES', 'Spain', false),
  ('ET', 'Ethiopia', true),
  ('FI', 'Finland', false),
  ('FJ', 'Fiji', false),
  ('FK', 'Falkland Islands (Malvinas)', false),
  ('FM', 'Micronesia', false),
  ('FO', 'Faroe Islands', false),
  ('FR', 'France', false),
  ('GA', 'Gabon', true),
  ('GB', 'United Kingdom', false),
  ('GD', 'Grenada', false),
  ('GE', 'Georgia', false),
  ('GF', 'French Guiana', false),
  ('GG', 'Guernsey', false),
  ('GH', 'Ghana', true),
  ('GI', 'Gibraltar', false),
  ('GL', 'Greenland', false),
  ('GM', 'Gambia', true),
  ('GN', 'Guinea', true),
  ('GP', 'Guadeloupe', false),
  ('GQ', 'Equatorial Guinea', true),
  ('GR', 'Greece', false),
  ('GS', 'South Georgia and the South Sandwich Islands', false),
  ('GT', 'Guatemala', false),
  ('GU', 'Guam', false),
  ('GW', 'Guinea-Bissau', true),
  ('GY', 'Guyana', false),
  ('HK', 'Hong Kong', false),
  ('HM', 'Heard Island and McDonald Islands', false),
  ('HN', 'Honduras', false),
  ('HR', 'Croatia', false),
  ('HT', 'Haiti', false),
  ('HU', 'Hungary', false),
  ('ID', 'Indonesia', false),
  ('IE', 'Ireland', false),
  ('IL', 'Israel', false),
  ('IM', 'Isle of Man', false),
  ('IN', 'India', false),
  ('IO', 'British Indian Ocean Territory', true),
  ('IQ', 'Iraq', false),
  ('IR', 'Iran', false),
  ('IS', 'Iceland', false),
  ('IT', 'Italy', false),
  ('JE', 'Jersey', false),
  ('JM', 'Jamaica', false),
  ('JO', 'Jordan', false),
  ('JP', 'Japan', false),
  ('KE', 'Kenya', true),
  ('KG', 'Kyrgyzstan', false),
  ('KH', 'Cambodia', false),
  ('KI', 'Kiribati', false),
  ('KM', 'Comoros', true),
  ('KN', 'Saint Kitts and Nevis', false),
  ('KP', 'North Korea', false),
  ('KR', 'South Korea', false),
  ('KW', 'Kuwait', false),
  ('KY', 'Cayman Islands', false),
  ('KZ', 'Kazakhstan', false),
  ('LA', 'Laos', false),
  ('LB', 'Lebanon', false),
  ('LC', 'Saint Lucia', false),
  ('LI', 'Liechtenstein', false),
  ('LK', 'Sri Lanka', false),
  ('LR', 'Liberia', true),
  ('LS', 'Lesotho', true),
  ('LT', 'Lithuania', false),
  ('LU', 'Luxembourg', false),
  ('LV', 'Latvia', false),
  ('LY', 'Libya', true),
  ('MA', 'Morocco', true),
  ('MC', 'Monaco', false),
  ('MD', 'Moldova', false),
  ('ME', 'Montenegro', false),
  ('MF', 'Saint Martin (French part)', false),
  ('MG', 'Madagascar', true),
  ('MH', 'Marshall Islands', false),
  ('MK', 'North Macedonia', false),
  ('ML', 'Mali', true),
  ('MM', 'Myanmar', false),
  ('MN', 'Mongolia', false),
  ('MO', 'Macao', false),
  ('MP', 'Northern Mariana Islands', false),
  ('MQ', 'Martinique', false),
  ('MR', 'Mauritania', true),
  ('MS', 'Montserrat', false),
  ('MT', 'Malta', false),
  ('MU', 'Mauritius', true),
  ('MV', 'Maldives', false),
  ('MW', 'Malawi', true),
  ('MX', 'Mexico', false),
  ('MY', 'Malaysia', false),
  ('MZ', 'Mozambique', true),
  ('NA', 'Namibia', true),
  ('NC', 'New Caledonia', false),
  ('NE', 'Niger', true),
  ('NF', 'Norfolk Island', false),
  ('NG', 'Nigeria', true),
  ('NI', 'Nicaragua', false),
  ('NL', 'Netherlands', false),
  ('NO', 'Norway', false),
  ('NP', 'Nepal', false),
  ('NR', 'Nauru', false),
  ('NU', 'Niue', false),
  ('NZ', 'New Zealand', false),
  ('OM', 'Oman', false),
  ('PA', 'Panama', false),
  ('PE', 'Peru', false),
  ('PF', 'French Polynesia', false),
  ('PG', 'Papua New Guinea', false),
  ('PH', 'Philippines', false),
  ('PK', 'Pakistan', false),
  ('PL', 'Poland', false),
  ('PM', 'Saint Pierre and Miquelon', false),
  ('PN', 'Pitcairn', false),
  ('PR', 'Puerto Rico', false),
  ('PS', 'Palestine', false),
  ('PT', 'Portugal', false),
  ('PW', 'Palau', false),
  ('PY', 'Paraguay', false),
  ('QA', 'Qatar', false),
  ('RE', 'Réunion', true),
  ('RO', 'Romania', false),
  ('RS', 'Serbia', false),
  ('RU', 'Russia', false),
  ('RW', 'Rwanda', true),
  ('SA', 'Saudi Arabia', false),
  ('SB', 'Solomon Islands', false),
  ('SC', 'Seychelles', true),
  ('SD', 'Sudan', true),
  ('SE', 'Sweden', false),
  ('SG', 'Singapore', false),
  ('SH', 'Saint Helena, Ascension and Tristan da Cunha', true),
  ('SI', 'Slovenia', false),
  ('SJ', 'Svalbard and Jan Mayen', false),
  ('SK', 'Slovakia', false),
  ('SL', 'Sierra Leone', true),
  ('SM', 'San Marino', false),
  ('SN', 'Senegal', true),
  ('SO', 'Somalia', true),
  ('SR', 'Suriname', false),
  ('SS', 'South Sudan', true),
  ('ST', 'Sao Tome and Principe', true),
  ('SV', 'El Salvador', false),
  ('SX', 'Sint Maarten (Dutch part)', false),
  ('SY', 'Syria', false),
  ('SZ', 'Eswatini', true),
  ('TC', 'Turks and Caicos Islands', false),
  ('TD', 'Chad', true),
  ('TF', 'French Southern Territories', true),
  ('TG', 'Togo', true),
  ('TH', 'Thailand', false),
  ('TJ', 'Tajikistan', false),
  ('TK', 'Tokelau', false),
  ('TL', 'Timor-Leste', false),
  ('TM', 'Turkmenistan', false),
  ('TN', 'Tunisia', true),
  ('TO', 'Tonga', false),
  ('TR', 'Türkiye', false),
  ('TT', 'Trinidad and Tobago', false),
  ('TV', 'Tuvalu', false),
  ('TW', 'Taiwan', false),
  ('TZ', 'Tanzania', true),
  ('UA', 'Ukraine', false),
  ('UG', 'Uganda', true),
  ('UM', 'United States Minor Outlying Islands', false),
  ('US', 'United States', false),
  ('UY', 'Uruguay', false),
  ('UZ', 'Uzbekistan', false),
  ('VA', 'Vatican City', false),
  ('VC', 'Saint Vincent and the Grenadines', false),
  ('VE', 'Venezuela', false),
  ('VG', 'Virgin Islands, British', false),
  ('VI', 'Virgin Islands, U.S.', false),
  ('VN', 'Vietnam', false),
  ('VU', 'Vanuatu', false),
  ('WF', 'Wallis and Futuna', false),
  ('WS', 'Samoa', false),
  ('YE', 'Yemen', false),
  ('YT', 'Mayotte', true),
  ('ZA', 'South Africa', true),
  ('ZM', 'Zambia', true),
  ('ZW', 'Zimbabwe', true);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  country_code text not null references public.countries(code),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  region text not null default '' check (char_length(region) <= 120),
  created_at timestamptz not null default now(),
  unique (id, country_code)
);
create unique index kahawa_cities_identity_idx
  on public.cities (country_code, lower(btrim(name)), lower(btrim(region)));

create table public.coffee_shops (
  id uuid primary key default gen_random_uuid(),
  country_code text not null references public.countries(code),
  city_id uuid not null,
  foreign key (city_id, country_code) references public.cities(id, country_code),
  name text not null check (char_length(btrim(name)) between 1 and 160),
  slug text not null unique check (char_length(slug) between 1 and 160 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 5000),
  address text not null default '' check (char_length(address) <= 500),
  postcode text check (char_length(postcode) <= 32),
  latitude double precision,
  longitude double precision,
  location extensions.geography(Point, 4326) generated always as (
    case when latitude is not null and longitude is not null
      then extensions.st_setsrid(extensions.st_makepoint(longitude, latitude), 4326)::extensions.geography
      else null end
  ) stored,
  website_url text check (char_length(website_url) <= 2048 and website_url ~* '^https?://[^[:space:]]+$'),
  phone text check (char_length(phone) <= 80),
  currency_code text check (currency_code ~ '^[A-Z]{3}$'),
  time_zone text check (char_length(time_zone) between 1 and 100),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null)),
  check (latitude between -90 and 90),
  check (longitude between -180 and 180),
  check (status <> 'published' or (latitude is not null and longitude is not null))
);

create index kahawa_shops_city_idx on public.coffee_shops (city_id, country_code);
create index kahawa_shops_country_status_idx on public.coffee_shops (country_code, status);
create index kahawa_shops_published_location_idx on public.coffee_shops
  using gist (location) where status = 'published' and location is not null;

create function public.touch_kahawa_shop_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.touch_kahawa_shop_updated_at() from public, anon, authenticated;
create trigger kahawa_shop_updated before update on public.coffee_shops
  for each row execute function public.touch_kahawa_shop_updated_at();

-- Public reads only. In Ver-0.004, even administrators manage data only via
-- SQL Editor; browser/API mutations will be designed in the admin release.
alter table public.countries enable row level security;
alter table public.cities enable row level security;
alter table public.coffee_shops enable row level security;
revoke all on table public.countries, public.cities, public.coffee_shops from public, anon, authenticated;
grant select on table public.countries, public.cities, public.coffee_shops to anon, authenticated;
grant usage on schema extensions to anon, authenticated;

create policy countries_public_read on public.countries for select to anon, authenticated using (true);
create policy cities_public_read on public.cities for select to anon, authenticated using (true);
create policy shops_public_published on public.coffee_shops for select to anon, authenticated
  using (status = 'published');
create policy shops_admin_read on public.coffee_shops for select to authenticated
  using ((select public.is_admin()));

-- Straight-line distance, in metres; published coffee shops only even for admins.
-- Coordinates are query inputs, never inserted into any application table.
-- Radius and result caps bound query work; security invoker respects RLS.
create function public.nearby_coffee_shops(
  p_latitude double precision,
  p_longitude double precision,
  p_radius_km double precision default 10,
  p_limit integer default 50
)
returns table (
  id uuid, name text, slug text, city_name text, country_code text,
  address text, latitude double precision, longitude double precision,
  distance_m double precision
)
language plpgsql stable security invoker set search_path = '' as $$
declare
  origin extensions.geography(Point, 4326);
begin
  if p_latitude is null or not (p_latitude between -90 and 90)
    or p_longitude is null or not (p_longitude between -180 and 180)
    or p_radius_km is null or not (p_radius_km between 0.1 and 250)
    or p_limit is null or not (p_limit between 1 and 100) then
    raise exception using errcode = '22023', message = 'Invalid coordinates, radius (0.1–250 km), or limit (1–100).';
  end if;

  origin := extensions.st_setsrid(extensions.st_makepoint(p_longitude, p_latitude), 4326)::extensions.geography;
  return query
    select s.id, s.name, s.slug, c.name, s.country_code, s.address,
      s.latitude, s.longitude, extensions.st_distance(s.location, origin)
    from public.coffee_shops s
    join public.cities c on c.id = s.city_id and c.country_code = s.country_code
    where s.status = 'published' and s.location is not null
      and extensions.st_dwithin(s.location, origin, p_radius_km * 1000)
    order by extensions.st_distance(s.location, origin), s.id
    limit p_limit;
end;
$$;
revoke all on function public.nearby_coffee_shops(double precision,double precision,double precision,integer)
  from public, anon, authenticated;
grant execute on function public.nearby_coffee_shops(double precision,double precision,double precision,integer)
  to anon, authenticated;

notify pgrst, 'reload schema';
commit;
