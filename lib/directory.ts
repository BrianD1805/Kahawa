import "server-only";
import type { createAuthClient } from "@/lib/auth/server";

type Client = NonNullable<Awaited<ReturnType<typeof createAuthClient>>>;

/** Called only after the existing admin identity and grant checks pass. */
export async function getDirectoryFoundationStatus(client: Client) {
  try {
    const [countries, africa, cities, shops, published, nearby, publicSearch] = await Promise.all([
      client.from("countries").select("code", { count: "exact", head: true }),
      client.from("countries").select("code", { count: "exact", head: true }).eq("africa_priority", true),
      client.from("cities").select("id", { count: "exact", head: true }),
      client.from("coffee_shops").select("id", { count: "exact", head: true }),
      client.from("coffee_shops").select("id", { count: "exact", head: true }).eq("status", "published"),
      // Fixed synthetic probe; never requests the administrator's own location.
      client.rpc("nearby_coffee_shops", { p_latitude: 0, p_longitude: 0, p_radius_km: 0.1, p_limit: 1 }),
      client.rpc("search_coffee_shops", { p_limit: 1 }),
    ]);
    if ([countries, africa, cities, shops, published].some(result => result.error || result.count === null)) {
      return { status: "unavailable" as const };
    }
    return {
      status: "connected" as const,
      countries: countries.count!, africa: africa.count!, cities: cities.count!,
      shops: shops.count!, published: published.count!,
      nearbyReady: !nearby.error,
      publicDirectoryReady: !publicSearch.error,
    };
  } catch {
    return { status: "unavailable" as const };
  }
}
