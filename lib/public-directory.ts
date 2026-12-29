import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase";
import { PAGE_SIZE, MAX_PAGE, validSlug, type Filters } from "@/lib/directory-filters";

export type Country = { code: string; name: string; africa_priority: boolean };
export type ShopSummary = {
  id: string; slug: string; name: string; city_name: string; country_name: string;
  country_code: string; description: string; photo_url: string | null; photo_alt: string | null;
};
export type ShopProfile = {
  id: string; slug: string; name: string; city_name: string; region: string;
  country_name: string; country_code: string; description: string; address: string;
  postcode: string | null; latitude: number; longitude: number;
  website_url: string | null; phone: string | null; currency_code: string | null;
  time_zone: string | null; opening_hours: string; facilities: string[];
  photos: {url: string; alt: string}[];
};

/** This deliberately uses the anonymous key and NO member/admin cookies. */
function publicClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, {
      ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(8000)
    }) }
  });
}
export async function getDirectory(filters: Filters) {
  const client = publicClient();
  if (!client) return { status: "unavailable" as const };
  try {
    const [countries, results] = await Promise.all([
      client.from("countries").select("code,name,africa_priority")
        .order("africa_priority", { ascending: false }).order("name"),
      client.rpc("search_coffee_shops", {
        p_name: filters.name, p_country: filters.country, p_city: filters.city,
        p_offset: (filters.page - 1) * PAGE_SIZE, p_limit: PAGE_SIZE + 1,
      }),
    ]);
    if (countries.error || results.error || !countries.data || !Array.isArray(results.data)) {
      return { status: "unavailable" as const };
    }
    const rows = results.data as ShopSummary[];
    return {
      status: "ready" as const, countries: countries.data as Country[],
      shops: rows.slice(0, PAGE_SIZE),
      hasNext: rows.length > PAGE_SIZE && filters.page < MAX_PAGE,
    };
  } catch { return { status: "unavailable" as const }; }
}
export const getShop = cache(async (slug: string) => {
  if (!validSlug(slug)) return { status: "missing" as const };
  const client = publicClient();
  if (!client) return { status: "unavailable" as const };
  try {
    const { data, error } = await client.rpc("get_coffee_shop_profile", { p_slug: slug });
    if (error || !Array.isArray(data)) return { status: "unavailable" as const };
    if (data.length === 0) return { status: "missing" as const };
    return { status: "ready" as const, shop: data[0] as ShopProfile };
  } catch { return { status: "unavailable" as const }; }
});

/** The geography RPC already exists in migration 0002; no write or tracking. */
export async function getNearby(input: import("@/lib/nearby").NearbyInput) {
  const { NEARBY_LIMIT, parseNearbyShops } = await import("@/lib/nearby");
  const client = publicClient();
  if (!client) return {status:"unavailable" as const};
  try {
    const {data,error} = await client.rpc("nearby_coffee_shops", {
      p_latitude:input.latitude,p_longitude:input.longitude,
      p_radius_km:input.radiusKm,p_limit:NEARBY_LIMIT,
    });
    const shops = error ? null : parseNearbyShops(data);
    if (!shops) return {status:"unavailable" as const};
    return {status:"ready" as const,shops};
  } catch { return {status:"unavailable" as const}; }
}
