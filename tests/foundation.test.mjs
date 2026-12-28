import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const content = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const bytes = path => readFileSync(new URL("../" + path, import.meta.url));
test("release version is consistent across application, service worker and package", () => {
  assert.equal(JSON.parse(content("package.json")).version, "0.0.2-2");
  assert.match(content("lib/site.ts"), /version: "0\.002\.2"/);
  assert.match(content("public/sw.js"), /VERSION = "0\.002\.2"/);
});
test("manifest includes standard and maskable launcher icons with correct pixel sizes", () => {
  const manifest = content("app/manifest.ts");
  for (const [name,size] of [["icon-192",192],["icon-512",512],["maskable-512",512],["apple-touch-icon",180],["favicon-32",32]]) {
    const png = bytes("public/icons/"+name+".png");
    assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
    assert.equal(png.readUInt32BE(16),size);
    assert.equal(png.readUInt32BE(20),size);
    if (!["apple-touch-icon","favicon-32"].includes(name)) assert.ok(manifest.includes(name+".png"));
  }
  assert.match(manifest,/purpose:"maskable"/);
  assert.match(manifest,/display: "standalone"/);
});
test("public routes and local offline assets exist", () => {
  for (const path of ["app/page.tsx","app/coffee-shops/page.tsx","app/blog/page.tsx","app/about/page.tsx","app/submit/page.tsx","public/offline.html","public/images/hero.webp","public/favicon.ico"]) assert.ok(existsSync(new URL("../"+path,import.meta.url)), path);
});
test("worker only caches intended public routes and guards credentialed or private responses", () => {
  const sw=content("public/sw.js");
  assert.match(sw,/request.method !== "GET"/);
  assert.match(sw,/request.headers.has\("authorization"\)/);
  assert.match(sw,/PUBLIC_PAGES.has\(url.pathname\)/);
  assert.match(sw,/private\|no-store/);
  assert.match(sw,/key.startsWith\(PREFIX\)/);
});
test("environment example does not encourage exposing privileged keys", () => {
  const env=content(".env.example");
  assert.match(env,/NEXT_PUBLIC_SUPABASE_URL=/);
  assert.match(env,/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=/);
  assert.doesNotMatch(env,/NEXT_PUBLIC_SUPABASE_(SERVICE_ROLE|SECRET)_KEY=/);
  assert.match(content(".gitignore"), /\.env\.\*/);
});
