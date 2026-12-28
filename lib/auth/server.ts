import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "@/lib/supabase";
import { authCookieOptions, type AuthScope } from "./cookie-options";
export async function createAuthClient(scope: AuthScope = "member") {
  const config = getSupabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions(scope),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (values) => {
        try {
          for (const {name,value,options} of values) cookieStore.set(name,value,options);
        } catch {
          // Server Components cannot write cookies; proxy refreshes sessions.
        }
      }
    }
  });
}
/** Never trust user metadata or a raw cookie as proof of authorization. */
export async function getIdentity(scope: AuthScope = "member") {
  const supabase = await createAuthClient(scope);
  if (!supabase) return { status: "unconfigured" as const };
  // getUser contacts Supabase Auth to verify the token/session.
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user || !user.email_confirmed_at) return { status: "anonymous" as const };
    return { status: "authenticated" as const, user, supabase };
  } catch { return { status: "anonymous" as const }; }
}
export async function checkAdmin(client: NonNullable<Awaited<ReturnType<typeof createAuthClient>>>) {
  try {
    const {data,error} = await client.rpc("is_admin");
    return {allowed: !error && data === true, unavailable: Boolean(error)};
  } catch { return {allowed:false,unavailable:true}; }
}
