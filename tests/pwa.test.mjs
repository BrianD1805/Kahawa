import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const origin="https://kahawa.blog";
function runtime(){
 const listeners={},entries=new Map(),fetches=[],deleted=[];
 let offline=false,skip=0,claimed=0;
 const key=req=>new URL(typeof req==="string"?req:req.url,origin).href;
 const cache={
  match:async(req)=>entries.get(key(req))?.clone(),
  put:async(req,res)=>entries.set(key(req),res.clone()),
 };
 const responder=(url,headers={})=>new Response(url.pathname==="/"?'<script src="/_next/static/chunks/public.js"></script>':"public",{
  headers:{"content-type":url.pathname.startsWith("/_next/")?"application/javascript":"text/html",...headers}
 });
 const self={location:{origin},addEventListener:(key,fn)=>listeners[key]=fn,skipWaiting:async()=>{skip++},clients:{claim:async()=>{claimed++}}};
 const fetch=async(req,opts)=>{
  const url=new URL(key(req));fetches.push({url,opts});
  if(offline)throw new Error("offline");
  return responder(url,url.pathname==="/blog"?{"Cache-Control":"private, no-store"}:{});
 };
 const caches={open:async()=>cache,keys:async()=>["kahawa-0.002.2","kahawa-0.003","kahawa-0.004","kahawa-0.005","kahawa-0.006","kahawa-0.007","other"],delete:async k=>deleted.push(k)};
 vm.runInNewContext(source("public/sw.js"),{self,caches,fetch,URL,Response,Set,Promise,Error});
 const lifecycle=(name,data)=>{let work;listeners[name]({data,waitUntil:p=>work=p});return work};
 const request=(path,init={})=>{let res;listeners.fetch({request:{url:new URL(path,origin).href,method:"GET",mode:"navigate",headers:new Headers(),...init},respondWith:p=>res=p});return res};
 return {entries,fetches,deleted,lifecycle,request,setOffline:()=>{offline=true},skipped:()=>skip,claimed:()=>claimed};
}
test("manifest preserves app identity, scope, launch icons and supported shortcuts",()=>{
 const manifest=source("app/manifest.ts");
 assert.match(manifest,/id: "\/"/);
 assert.match(manifest,/start_url: "\/", scope: "\/", display: "standalone"/);
 for(const path of ["/near-me","/coffee-shops","/blog","/submit"])assert.ok(manifest.includes('url:"'+path+'"'));
 assert.match(source("app/layout.tsx"),/manifest: "\/manifest.webmanifest"/);
 assert.match(source("app/layout.tsx"),/strategy="beforeInteractive"/);
 assert.match(source("components/install.tsx"),/appinstalled/);
 for(const [filename,w,h] of [["desktop",1440,900],["mobile",390,844]]){
  const image=readFileSync(new URL("../public/images/pwa/"+filename+".png",import.meta.url));
  assert.equal(image.readUInt32BE(16),w);
  assert.equal(image.readUInt32BE(20),h);
  assert.ok(manifest.includes('/images/pwa/'+filename+'.png'));
 }
});
test("installation warms only public content, omits cookies, and waits for user update approval",async()=>{
 const rt=runtime();
 await rt.lifecycle("install");
 for(const path of ["/offline.html","/","/about","/install","/_next/static/chunks/public.js"])assert.ok(rt.entries.has(origin+path),path);
 for(const path of ["/blog","/coffee-shops","/near-me","/admin","/account","/submit","/login"])assert.ok(!rt.entries.has(origin+path),path);
 assert.ok(rt.fetches.every(f=>f.opts.credentials==="omit"));
 assert.equal(rt.skipped(),0);
 await rt.lifecycle("message",{type:"OTHER"});
 assert.equal(rt.skipped(),0);
 await rt.lifecycle("message",{type:"SKIP_WAITING"});
 assert.equal(rt.skipped(),1);
 await rt.lifecycle("activate");
 assert.equal(rt.claimed(),1);
 assert.deepEqual(rt.deleted,["kahawa-0.002.2","kahawa-0.003","kahawa-0.004","kahawa-0.005","kahawa-0.006"]);
});
test("private routes, writes, RSC, query and credentialed requests never enter the cache",async()=>{
 const rt=runtime();
 for(const path of ["/admin","/admin/login","/account","/login","/register","/submit","/auth/confirm","/update-password","/pwa-status.txt?check=1","/?token=secret","/about?_rsc=abc","https://elsewhere.example/images/photo.webp"])
  assert.equal(rt.request(path),undefined,path);
 assert.equal(rt.request("/",{method:"POST"}),undefined);
 assert.equal(rt.request("/api/nearby-coffee-shops",{method:"POST",mode:"cors"}),undefined);
 assert.equal(rt.request("https://tile.openstreetmap.org/8/12/13.png",{mode:"no-cors"}),undefined);
 assert.equal(rt.request("/",{headers:new Headers({authorization:"Bearer example"})}),undefined);
 assert.equal(rt.request("/",{headers:new Headers({rsc:"1"})}),undefined);
 await rt.request("/blog");assert.equal(rt.entries.size,0);
});
test("offline navigation returns cached public HTML or safe offline fallback",async()=>{
 const rt=runtime();
 await rt.lifecycle("install");
 rt.setOffline();
 assert.match(await (await rt.request("/")).text(),/public.js/);
 assert.equal(await (await rt.request("/blog")).text(),"public");
 assert.equal(rt.request("/account"),undefined);
 assert.equal(await (await rt.request("/coffee-shops?city=Nairobi")).text(),"public");
 assert.equal(await (await rt.request("/coffee-shops/example")).text(),"public");
 assert.ok(!rt.entries.has(origin+"/coffee-shops/example"));
 assert.equal(await (await rt.request("/near-me")).text(),"public");
 assert.ok(!rt.entries.has(origin+"/near-me"));
});
