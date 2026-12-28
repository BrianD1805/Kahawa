import { NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "@/lib/auth/server";
import { authSiteUrl } from "@/lib/supabase";

function redirectTo(path: string) {
  const response = NextResponse.redirect(new URL(path,authSiteUrl()));
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
}
/** Used by the Supabase confirmation and recovery email templates. */
export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const token_hash = request.nextUrl.searchParams.get("token_hash");
  const client = await createAuthClient();
  if (!client || !token_hash || token_hash.length > 512 || (type !== "email" && type !== "recovery")) {
    return redirectTo("/login?link=invalid");
  }
  try {
    const {error} = await client.auth.verifyOtp({token_hash,type});
    if (error) return redirectTo("/login?link=invalid");
  } catch { return redirectTo("/login?link=invalid"); }
  return redirectTo(type === "recovery" ? "/update-password" : "/account");
}
