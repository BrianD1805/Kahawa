import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase";
import { authCookieOptions } from "@/lib/auth/cookie-options";

// Refresh Supabase SSR sessions only on identity-dependent routes. Public pages
// keep their static rendering and never include personal information.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({request});
  const config = getSupabaseConfig();
  if (config) {
    const client = createServerClient(config.url, config.key, {
      cookieOptions: authCookieOptions(request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/") ? "admin" : "member"),
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          for (const {name,value} of cookiesToSet) request.cookies.set(name,value);
          const previousCookies = response.cookies.getAll();
          const previousHeaders = new Headers(response.headers);
          response = NextResponse.next({request});
          for (const cookie of previousCookies) response.cookies.set(cookie);
          for (const {name,value,options} of cookiesToSet) response.cookies.set(name,value,options);
          for (const [key,value] of previousHeaders.entries()) {
            if (["cache-control","expires","pragma"].includes(key)) response.headers.set(key,value);
          }
          for (const [key,value] of Object.entries(headers)) response.headers.set(key,value);
        }
      }
    });
    // Cookie rotation; protected pages independently verify the user and role.
    try { await client.auth.getClaims(); } catch { /* protect routes independently if Auth is unavailable */ }
  }
  response.headers.set("Cache-Control","private, no-store, max-age=0, must-revalidate");
  response.headers.set("Netlify-CDN-Cache-Control","no-store");
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
}
export const config = {
  matcher: ["/submit/:path*","/login/:path*","/register/:path*","/account/:path*","/admin/:path*","/forgot-password/:path*","/resend-confirmation/:path*","/update-password/:path*","/auth/:path*"],
};
