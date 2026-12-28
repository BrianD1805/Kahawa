import { NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "@/lib/auth/server";
import { authSiteUrl } from "@/lib/supabase";
// Optional same-browser PKCE callback; the supplied email templates use /auth/confirm.
export async function GET(request: NextRequest) {
  const client = await createAuthClient();
  const code = request.nextUrl.searchParams.get("code");
  let path = "/login?link=invalid";
  if (client && code && code.length <= 512) {
    try {
      const {error} = await client.auth.exchangeCodeForSession(code);
      if (!error) path = request.nextUrl.searchParams.get("flow") === "recovery" ? "/update-password" : "/account";
    } catch { /* invalid or expired link */ }
  }
  const response = NextResponse.redirect(new URL(path,authSiteUrl()));
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
}
