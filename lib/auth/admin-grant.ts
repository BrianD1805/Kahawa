import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_MAX_AGE = 30 * 60;
export const ADMIN_GRANT_COOKIE = "kahawa-admin-grant";
type Grant = { v:1; sub:string; sid:string; exp:number };

// Require a fresh 256-bit secret and fail closed when unconfigured.
export function adminSecret(): Buffer | null {
  const value=process.env.ADMIN_SESSION_SECRET?.trim();
  return value && /^[a-f0-9]{64}$/i.test(value) ? Buffer.from(value,"hex") : null;
}
const mac=(payload:string,key:Buffer) => createHmac("sha256",key).update(payload).digest();

export function issueAdminGrant(userId:string, sessionId:string, key:Buffer, now=Math.floor(Date.now()/1000)) {
  const grant:Grant={v:1,sub:userId,sid:sessionId,exp:now+ADMIN_SESSION_MAX_AGE};
  const payload=Buffer.from(JSON.stringify(grant)).toString("base64url");
  return payload+"."+mac(payload,key).toString("base64url");
}
export function verifyAdminGrant(token:string|undefined,userId:string,sessionId:string,key:Buffer,now=Math.floor(Date.now()/1000)) {
  if (!token || token.length>1024) return false;
  const parts=token.split(".");
  if (parts.length!==2 || !parts.every(p=>/^[a-zA-Z0-9_-]+$/.test(p))) return false;
  const [payload,signature]=parts;
  try {
    const actual=Buffer.from(signature,"base64url");
    const expected=mac(payload,key);
    if(actual.length!==expected.length || !timingSafeEqual(actual,expected)) return false;
    const grant=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")) as Partial<Grant>;
    return grant.v===1 && grant.sub===userId && grant.sid===sessionId &&
      typeof grant.exp==="number" && Number.isSafeInteger(grant.exp) &&
      grant.exp>now && grant.exp<=now+ADMIN_SESSION_MAX_AGE;
  } catch { return false; }
}
