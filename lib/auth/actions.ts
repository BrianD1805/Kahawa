"use server";

import { redirect } from "next/navigation";
import { createAuthClient, getIdentity } from "./server";
import { authSiteUrl } from "@/lib/supabase";
import { type ActionState, stringField, normalizedEmail, validEmail, validPassword, displayName, validDisplayName } from "./validation";

const unavailable = { error: "Account services are not connected yet. Please try again later." };
const retry = { error: "Something went wrong. Please try again." };

export async function signIn(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = normalizedEmail(form);
  const password = stringField(form,"password");
  if (!validEmail(email) || !password || password.length > 128) return {error:"Enter a valid email address and password."};
  const client = await createAuthClient();
  if (!client) return unavailable;
  try {
    const {error} = await client.auth.signInWithPassword({email,password});
    if (error) return {error:"We could not sign you in. Check your details and confirm your email address."};
  } catch { return retry; }
  redirect("/account");
}
export async function signUp(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = normalizedEmail(form), password = stringField(form,"password"), name = displayName(form);
  if (!validDisplayName(name)) return {error:"Enter a name between 2 and 80 characters."};
  if (!validEmail(email)) return {error:"Enter a valid email address."};
  if (!validPassword(password)) return {error:"Use a password between 10 and 128 characters."};
  if (password !== stringField(form,"confirm_password")) return {error:"Your passwords do not match."};
  const client = await createAuthClient();
  if (!client) return unavailable;
  let signedIn = false;
  try {
    const {data,error} = await client.auth.signUp({
      email,password,
      options:{data:{display_name:name}, emailRedirectTo:authSiteUrl()+"/auth/confirm"}
    });
    if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
      if(error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") return {error:"Please wait a few minutes before trying again."};
      return {error:"We could not create your account. Please check the information and try again."};
    }
    signedIn = Boolean(data?.session);
  } catch { return retry; }
  if (signedIn) redirect("/account");
  return {success:"If your address is eligible, a confirmation email will be sent. Open the link in that email to activate your account. If you already have an account, you can sign in or reset your password."};
}
export async function resendConfirmation(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = normalizedEmail(form);
  if (!validEmail(email)) return {error:"Enter a valid email address."};
  const client = await createAuthClient();
  if (!client) return unavailable;
  try {
    await client.auth.resend({type:"signup",email,options:{emailRedirectTo:authSiteUrl()+"/auth/confirm"}});
  } catch { return retry; }
  return {success:"If your account is waiting for verification, a new confirmation email will be sent. Check your inbox and spam folder."};
}
export async function requestPasswordReset(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = normalizedEmail(form);
  if (!validEmail(email)) return {error:"Enter a valid email address."};
  const client = await createAuthClient();
  if (!client) return unavailable;
  try {
    await client.auth.resetPasswordForEmail(email,{redirectTo:authSiteUrl()+"/auth/confirm"});
  } catch { return retry; }
  return {success:"If an account exists for this address, password reset instructions will be sent. Check your inbox and spam folder."};
}
export async function updatePassword(_previous: ActionState, form: FormData): Promise<ActionState> {
  const password = stringField(form,"password");
  if (!validPassword(password)) return {error:"Use a password between 10 and 128 characters."};
  if (password !== stringField(form,"confirm_password")) return {error:"Your passwords do not match."};
  const identity = await getIdentity();
  if (identity.status !== "authenticated") return {error:"Your session has expired. Request a new reset link or sign in again."};
  try {
    const {error} = await identity.supabase.auth.updateUser({password});
    if (error) return {error:"The password could not be changed. Request a new reset link if necessary."};
  } catch { return retry; }
  redirect("/account?password=updated");
}
export async function saveProfile(_previous: ActionState, form: FormData): Promise<ActionState> {
  const name = displayName(form);
  if (!validDisplayName(name)) return {error:"Enter a name between 2 and 80 characters."};
  const identity = await getIdentity();
  if (identity.status !== "authenticated") return {error:"Please sign in again before saving."};
  const {error,data} = await identity.supabase.from("profiles")
    .update({display_name:name}).eq("id",identity.user.id).select("display_name").maybeSingle();
  if (error || !data) return {error:"Your profile could not be saved. Check the database connection."};
  return {success:"Your profile has been updated."};
}
export async function signOut() {
  const client = await createAuthClient();
  if (client) {
    const {error} = await client.auth.signOut({scope:"local"});
    if(error) redirect("/account?signout=failed");
  }
  redirect("/login?signedout=1");
}
