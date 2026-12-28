import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const read=(p)=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Comfortaa is self-hosted, global, and the hero coffee word retains its serif treatment",()=>{
 const css=read("app/globals.css");
 assert.match(css,/font-family:var\(--font-main\)/);
 assert.match(css,/--font-main:'Comfortaa'/);
 assert.match(css,/h1,h2,h3\{font-family:var\(--font-main\)/);
 assert.match(css,/\.brand\{[^}]+font-family:var\(--font-main\)/);
 assert.match(css,/\.hero h1 \.coffee-word\{font-family:Georgia/);
 assert.match(read("app/page.tsx"),/<em className="coffee-word">coffee/);
 for (const [,path] of css.matchAll(/url\((\/fonts\/[^)]+\.woff2)\)/g)) {
   const font=readFileSync(new URL("../public"+path,import.meta.url));
   assert.equal(font.subarray(0,4).toString(),"wOF2");
 }
 assert.ok(existsSync(new URL("../public/fonts/Comfortaa-LICENSE.txt",import.meta.url)));
 assert.match(read("public/offline.html"),/font-family:Comfortaa/);
 assert.match(read("public/sw.js"),/\/fonts\/comfortaa-latin-wght-normal\.woff2/);
});
