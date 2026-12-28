/** Public Supabase configuration. No service-role or secret key is used. */
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !key.startsWith("sb_publishable_")) return null;
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}
export function authSiteUrl() {
  const configured = process.env.AUTH_SITE_URL?.trim() || "https://kahawacoffee.netlify.app";
  try {
    const parsed = new URL(configured);
    if (parsed.protocol === "https:" || (parsed.protocol === "http:" && ["localhost","127.0.0.1"].includes(parsed.hostname))) {
      return parsed.origin;
    }
  } catch { /* use the development deployment URL */ }
  return "https://kahawacoffee.netlify.app";
}
