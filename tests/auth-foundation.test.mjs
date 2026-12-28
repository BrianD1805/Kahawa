import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const read = (p) => readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("authentication routes, profile and protected administration are present",()=>{
  for (const p of ["app/login/page.tsx","app/register/page.tsx","app/forgot-password/page.tsx","app/resend-confirmation/page.tsx","app/update-password/page.tsx","app/account/page.tsx","app/admin/page.tsx","app/auth/confirm/route.ts","proxy.ts"]) assert.ok(existsSync(new URL("../"+p,import.meta.url)),p);
  assert.match(read("lib/auth/server.ts"),/auth\.getUser\(\)/);
  assert.match(read("lib/auth/server.ts"),/rpc\("is_admin"\)/);
  assert.match(read("app/admin/page.tsx"),/identity.status !== "authenticated"/);
  assert.ok(read("app/admin/page.tsx").indexOf('identity.status !== "authenticated"') < read("app/admin/page.tsx").indexOf('from("profiles")'));
});
test("server-only cookie authentication and private responses are not cached",()=>{
  assert.match(read("lib/auth/cookie-options.ts"),/httpOnly:\s*true/);
  assert.match(read("proxy.ts"),/auth\.getClaims\(\)/);
  const privateRoutes=["login","register","forgot-password","resend-confirmation","update-password","account","admin","auth"];
  for(const r of privateRoutes) assert.ok(read("proxy.ts").includes("/"+r));
  const sw=read("public/sw.js").match(/const PUBLIC_PAGES = (.*);/)[1];
  for(const r of privateRoutes) assert.ok(!sw.includes("/"+r));
  assert.match(read("proxy.ts"),/private, no-store/);
});
test("SQL denies direct role mutation and restricts profile updates by field and owner",()=>{
  const sql=read("supabase/migrations/0001_auth_foundation.sql").toLowerCase();
  assert.match(sql,/alter table public\.profiles enable row level security/);
  assert.match(sql,/alter table public\.admin_users enable row level security/);
  assert.match(sql,/revoke all on table public\.admin_users from public, anon, authenticated/);
  assert.match(sql,/grant update \(display_name\) on table public\.profiles to authenticated/);
  assert.match(sql,/using \(\(select auth\.uid\(\)\) = id\)/);
  assert.match(sql,/with check \(\(select auth\.uid\(\)\) = id\)/);
  assert.match(sql,/security definer\s+set search_path = ''/);
  assert.doesNotMatch(sql,/grant\s+(?:all|insert|update|delete)\s+on\s+(?:table\s+)?public\.admin_users/);
});
test("email link handling permits only expected confirmation types and fixed destinations",()=>{
  const route=read("app/auth/confirm/route.ts");
  assert.match(route,/type !== "email" && type !== "recovery"/);
  assert.match(route,/verifyOtp/);
  assert.match(route,/"\/update-password" : "\/account"/);
  assert.doesNotMatch(route,/searchParams\.get\("next"\)/);
});
