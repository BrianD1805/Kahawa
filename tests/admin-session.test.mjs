import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {readFile} from "node:fs/promises";
import ts from "typescript";
// Transpile a pure cryptographic helper in-memory for the Node test runner.
const src=await readFile(new URL("../lib/auth/admin-grant.ts",import.meta.url),"utf8");
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {issueAdminGrant,verifyAdminGrant,ADMIN_SESSION_MAX_AGE}=await import("data:text/javascript;base64,"+Buffer.from(js).toString("base64"));
const key=Buffer.alloc(32,7), now=1730000000;
test("admin session proof has independent user, session and hard-expiry bindings",()=>{
 const token=issueAdminGrant("admin1","session1",key,now);
 assert.equal(verifyAdminGrant(token,"admin1","session1",key,now),true);
 assert.equal(verifyAdminGrant(token,"admin2","session1",key,now),false);
 assert.equal(verifyAdminGrant(token,"admin1","session2",key,now),false);
 assert.equal(verifyAdminGrant(token,"admin1","session1",key,now+ADMIN_SESSION_MAX_AGE-1),true);
 assert.equal(verifyAdminGrant(token,"admin1","session1",key,now+ADMIN_SESSION_MAX_AGE),false);
 assert.equal(verifyAdminGrant(token,"admin1","session1",Buffer.alloc(32,9),now),false);
 assert.equal(verifyAdminGrant("bad","admin1","session1",key,now),false);
 const [payload,sig]=token.split(".");
 const altered=Buffer.from(JSON.stringify({v:1,sub:"admin1",sid:"session1",exp:now+100000})).toString("base64url")+"."+sig;
 assert.equal(verifyAdminGrant(altered,"admin1","session1",key,now),false);
 assert.ok(payload && sig);
});
test("admin gate is separate, requires role check and password before signing a grant",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const actions=read("lib/auth/admin-actions.ts"), gate=read("lib/auth/admin-server.ts");
 assert.match(actions,/createAuthClient\("admin"\)/);
 assert.ok(actions.indexOf("signInWithPassword")<actions.indexOf("writeAdminGrant(data.user.id,sid)"));
 assert.match(actions,/checkAdmin\(client\)/);
 assert.match(gate,/getIdentity\("admin"\)/);
 assert.match(gate,/verifyAdminGrant\(/);
 assert.match(gate,/checkAdmin\(identity.supabase\)/);
 assert.match(read("app/admin/page.tsx"),/redirect\("\/admin\/login"\)/);
 assert.match(read("lib/auth/cookie-options.ts"),/path:"\/admin"/);
 assert.match(actions,/signOut\(\{scope:"local"\}\)/);
});
