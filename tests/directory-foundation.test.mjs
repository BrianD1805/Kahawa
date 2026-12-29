import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const sql=read("supabase/migrations/0002_directory_foundation.sql");
test("directory migration is separate, additive, and seeds worldwide ISO references only",()=>{
  assert.match(sql,/^begin;/m);
  assert.match(sql,/^commit;/m);
  assert.doesNotMatch(sql,/\b(drop|truncate)\b/i);
  assert.doesNotMatch(sql,/insert into public\.(profiles|admin_users|cities|coffee_shops)/i);
  const entries=[...sql.matchAll(/^  \('([A-Z]{2})', '[^\n]+', (true|false)\)[,;]/gm)];
  assert.equal(entries.length,249);
  assert.equal(new Set(entries.map(x=>x[1])).size,249);
  for(const code of ["KE","ZA","GH","ET","TZ","UG"]) assert.ok(entries.some(x=>x[1]===code&&x[2]==="true"));
  for(const code of ["GB","US","AU","NZ","JP","BR"]) assert.ok(entries.some(x=>x[1]===code&&x[2]==="false"));
});
test("directory tables enforce RLS, no Data API mutations, and consistent locations",()=>{
  for(const table of ["countries","cities","coffee_shops"]) assert.match(sql,new RegExp("alter table public\\."+table+" enable row level security"));
  assert.match(sql,/revoke all on table public\.countries, public\.cities, public\.coffee_shops from public, anon, authenticated/);
  assert.match(sql,/grant select on table public\.countries, public\.cities, public\.coffee_shops to anon, authenticated/);
  assert.doesNotMatch(sql,/grant (insert|update|delete|all) on table/i);
  assert.match(sql,/using \(status = 'published'\)/);
  assert.match(sql,/using \(\(select public\.is_admin\(\)\)\)/);
  assert.match(sql,/foreign key \(city_id, country_code\) references public\.cities\(id, country_code\)/);
  assert.match(sql,/check \(status <> 'published' or \(latitude is not null and longitude is not null\)\)/);
});
test("nearby search uses indexed PostGIS geography, metres, explicit published filter and caps",()=>{
  assert.match(sql,/create extension if not exists postgis with schema extensions/i);
  assert.match(sql,/geography\(Point, 4326\)/);
  assert.match(sql,/st_makepoint\(longitude, latitude\)/);
  assert.match(sql,/using gist \(location\) where status = 'published' and location is not null/);
  assert.match(sql,/security invoker set search_path = ''/);
  assert.match(sql,/p_radius_km between 0\.1 and 250/);
  assert.match(sql,/p_limit between 1 and 100/);
  assert.match(sql,/s\.status = 'published' and s\.location is not null/);
  assert.match(sql,/st_dwithin\(s\.location, origin, p_radius_km \* 1000\)/);
  assert.match(sql,/order by extensions\.st_distance\(s\.location, origin\), s\.id/);
  assert.match(sql,/limit p_limit/);
  assert.doesNotMatch(sql,/security definer/i);
});
test("directory admin diagnostics run after authentication, handle missing migration, and use fixed probe",()=>{
  const page=read("app/admin/page.tsx"), lib=read("lib/directory.ts");
  assert.ok(page.indexOf('identity.status !== "authenticated"')<page.indexOf("getDirectoryFoundationStatus(identity.supabase)"));
  assert.match(page,/Setup required/);
  assert.match(lib,/import "server-only"/);
  assert.match(lib,/p_latitude: 0, p_longitude: 0/);
  assert.match(lib,/nearbyReady: !nearby.error/);
  assert.match(lib,/status: "unavailable"/);
});
