import "server-only";
import { cookies } from "next/headers";
import { checkAdmin, createAuthClient, getIdentity } from "./server";
import { adminSecret, ADMIN_GRANT_COOKIE, ADMIN_SESSION_MAX_AGE, issueAdminGrant, verifyAdminGrant } from "./admin-grant";
import { getSupabaseConfig } from "@/lib/supabase";

export function adminConfigured() { return Boolean(adminSecret() && getSupabaseConfig()); }
const grantOptions = {httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict" as const,path:"/admin"};

type AuthClient=NonNullable<Awaited<ReturnType<typeof createAuthClient>>>;
export async function verifiedSessionId(client:AuthClient, userId:string) {
  try {
    const {data,error}=await client.auth.getClaims();
    const claims=data?.claims;
    if(error || claims?.sub!==userId || typeof claims.session_id!=="string" || !claims.session_id) return null;
    return claims.session_id;
  } catch {return null;}
}
export async function writeAdminGrant(userId:string,sessionId:string) {
  const key=adminSecret();
  if(!key) return false;
  const store=await cookies();
  store.set(ADMIN_GRANT_COOKIE,issueAdminGrant(userId,sessionId,key),{...grantOptions,maxAge:ADMIN_SESSION_MAX_AGE});
  return true;
}
export async function clearAdminGrant() {
  const store=await cookies();
  store.set(ADMIN_GRANT_COOKIE,"",{...grantOptions,maxAge:0});
}
/** Check all gates before reading administrative data or running a future admin action. */
export async function getAdminIdentity() {
  const key=adminSecret();
  if(!key || !getSupabaseConfig()) return {status:"unconfigured" as const};
  const store=await cookies();
  const token=store.get(ADMIN_GRANT_COOKIE)?.value;
  if(!token) return {status:"anonymous" as const};
  const identity=await getIdentity("admin");
  if(identity.status!=="authenticated") return {status:"anonymous" as const};
  const sid=await verifiedSessionId(identity.supabase,identity.user.id);
  if(!sid || !verifyAdminGrant(token,identity.user.id,sid,key)) return {status:"anonymous" as const};
  const role=await checkAdmin(identity.supabase);
  if(!role.allowed) return {status:"denied" as const};
  return {status:"authenticated" as const,user:identity.user,supabase:identity.supabase};
}
