import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const lib=await import("data:text/javascript;base64,"+Buffer.from(ts.transpileModule(read("lib/listing.ts"),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString("base64"));
const {parseListing,safeHttpUrl,imageExtension}=lib;
const form=(data={})=>{const f=new FormData();for(const [k,v] of Object.entries({name:"A Café",country_code:"KE",city:"Nairobi",...data}))f.set(k,String(v));return f;};
test("listing validation permits drafts and requires both valid geographic coordinates to publish",()=>{
 assert.ok(parseListing(form()).listing);
 assert.ok(parseListing(form(),true).error);
 assert.ok(parseListing(form({latitude:"-1.28",longitude:"36.82"}),true).listing);
 for(const invalid of [{latitude:90.1,longitude:0},{latitude:0},{latitude:0,longitude:181},{latitude:"NaN",longitude:0},{country_code:"ZZZZ"},{name:""},{city:""},{name:"a".repeat(161)}])assert.ok(parseListing(form(invalid)).error);
 assert.deepEqual(parseListing(form({facilities:"Wi-Fi, , Outdoor seating",currency_code:"kes"})).listing.facilities,"Wi-Fi, Outdoor seating");
 assert.equal(parseListing(form({currency_code:"kes"})).listing.currency_code,"KES");
});
test("safe URLs and bounded raster image types reject unsafe inputs",()=>{
 assert.ok(safeHttpUrl("https://example.test/image.webp",true));assert.ok(!safeHttpUrl("http://example.test/image.webp",true));assert.ok(!safeHttpUrl("https://name:password@example.test"));assert.ok(!safeHttpUrl("javascript:alert(1)"));
 assert.equal(imageExtension(Uint8Array.from([255,216,255]),"image/jpeg"),"jpg");
 assert.equal(imageExtension(Uint8Array.from([137,80,78,71,13,10,26,10]),"image/png"),"png");
 assert.equal(imageExtension(Buffer.from("RIFFxxxxWEBP"),"image/webp"),"webp");
 assert.equal(imageExtension(Buffer.from("<svg>"),"image/png"),null);
});
test("mutation endpoints check member identity or admin grant independently",()=>{
 const s=read("lib/listing-actions.ts");
 for(const name of ["saveShop","rejectSubmission","saveCity","addPhoto","removePhoto"]){
  const body=s.split("export async function "+name)[1].split("export async function")[0];assert.match(body,/await getAdminIdentity\(\)/);
 }
 assert.match(s.split("export async function submitShop")[1].split("export async function")[0],/await getIdentity\(\)/);
 assert.match(s,/photoUrl=bucket.getPublicUrl/);assert.match(s,/file.size>PHOTO_LIMIT/);
 assert.match(s,/upsert:false/);assert.doesNotMatch(s,/SERVICE_ROLE|SECRET_KEY/);
});
test("SQL queue is private, approval is atomic, admin-only RPCs and photo bucket are bounded",()=>{
 const sql=read("supabase/migrations/0004_shop_administration.sql");
 assert.match(sql,/enable row level security/);assert.match(sql,/submitted_by = \(select auth.uid\(\)\) or \(select public.is_admin\(\)\)/);
 assert.match(sql,/pg_advisory_xact_lock/);assert.match(sql,/email_confirmed_at is not null/);
 assert.match(sql,/select status into s_status[^;]+for update/);assert.match(sql,/status='approved',shop_id=result/);
 assert.match(sql,/current_stamp is distinct from p_expected/);assert.match(sql,/not public.is_admin\(\)/);
 assert.match(sql,/listing_tier text not null default 'basic'/);assert.match(sql,/1500000,array\['image\/jpeg','image\/png','image\/webp'\]/);
 assert.match(sql,/from public,anon,authenticated/);assert.match(sql,/begin;[\s\S]+commit;/);
});
test("administration and submissions remain private to the current session and never enter offline cache",()=>{
 assert.match(read("proxy.ts"),/\/submit\/:path\*/);assert.match(read("next.config.ts"),/\["\/submit", "\/login"/);
 assert.match(read("app/account/submissions/page.tsx"),/\.eq\("submitted_by",who.user.id\)/);
 const sw=read("public/sw.js").match(/const PUBLIC_PAGES = new Set\(([^\n]+)/)[1];assert.doesNotMatch(sw,/admin|account|submit/);
});
