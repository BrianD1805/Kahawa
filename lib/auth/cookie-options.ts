export type AuthScope = "member" | "admin";
export const ADMIN_AUTH_COOKIE = "kahawa-admin-auth";
export function authCookieOptions(scope: AuthScope) {
  const common = {httpOnly:true,sameSite:"lax" as const,secure:process.env.NODE_ENV==="production"};
  return scope === "admin"
    ? {...common,name:ADMIN_AUTH_COOKIE,path:"/admin"}
    : {...common,path:"/"};
}
