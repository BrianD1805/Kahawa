import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Anonymous, least-privileged browser client; future data access must use RLS. */
let client: SupabaseClient | null = null;
export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;
  if (!client) client = createClient(url, key);
  return client;
}
export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
);
