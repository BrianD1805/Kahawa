"use server";

import { redirect } from "next/navigation";
import { createAuthClient, checkAdmin } from "./server";
import { adminConfigured, clearAdminGrant, verifiedSessionId, writeAdminGrant } from "./admin-server";
import { type ActionState, normalizedEmail, validEmail, stringField } from "./validation";

const denied={error:"Unable to sign in as an administrator. Check your credentials and administrator access."};

export async function adminSignIn(_previous:ActionState,form:FormData):Promise<ActionState> {
  await clearAdminGrant();
  if(!adminConfigured()) return {error:"Administrator sign-in is not configured yet."};
  const email=normalizedEmail(form),password=stringField(form,"password");
  if(!validEmail(email)||!password||password.length>128) return denied;
  const client=await createAuthClient("admin");
  if(!client) return denied;
  try {
    // Separate Supabase storage namespace: a community session cannot satisfy this step.
    const {data,error}=await client.auth.signInWithPassword({email,password});
    if(error||!data.user||!data.session||!data.user.email_confirmed_at) {
      await client.auth.signOut({scope:"local"});
      return denied;
    }
    const role=await checkAdmin(client);
    const sid=role.allowed ? await verifiedSessionId(client,data.user.id) : null;
    if(!sid || !await writeAdminGrant(data.user.id,sid)) {
      await client.auth.signOut({scope:"local"});
      return denied;
    }
  } catch {
    // The grant was cleared before sign-in; fail closed even if Auth is unavailable.
    await clearAdminGrant();
    try {await client.auth.signOut({scope:"local"});} catch {/* safely deny */}
    return denied;
  }
  redirect("/admin");
}

export async function adminSignOut() {
  // Remove the signed grant independently of the Supabase connection.
  await clearAdminGrant();
  const client=await createAuthClient("admin");
  if(client) {
    try {await client.auth.signOut({scope:"local"});} catch {/* proof already removed */}
  }
  redirect("/admin/login?signedout=1");
}
