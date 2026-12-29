import { validSlug } from "./directory-filters";

export const RADII = [1, 2, 5, 10, 25, 50, 100, 250] as const;
export const DEFAULT_RADIUS = 5;
export const NEARBY_LIMIT = 100;
export type Coordinates = { latitude: number; longitude: number };
export type NearbyInput = Coordinates & { radiusKm: number };
export type NearbyShop = Coordinates & {
  id: string; name: string; slug: string; city_name: string; country_code: string;
  address: string; distance_m: number;
};
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function inRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}
export function validCoordinates(value: unknown): value is Coordinates & Record<string, unknown> {
  return record(value) && inRange(value.latitude,-90,90) && inRange(value.longitude,-180,180);
}
export function parseNearbyInput(value: unknown): NearbyInput | null {
  if (!record(value) || !validCoordinates(value) || !inRange(value.radiusKm,0.1,250)) return null;
  return { latitude: value.latitude, longitude: value.longitude, radiusKm: value.radiusKm };
}
export function roundCoordinates(value: Coordinates): Coordinates {
  return { latitude: Math.round(value.latitude*10000)/10000, longitude: Math.round(value.longitude*10000)/10000 };
}
export function parseNearbyShops(value: unknown): NearbyShop[] | null {
  if (!Array.isArray(value) || value.length > NEARBY_LIMIT) return null;
  const rows: NearbyShop[] = [];
  const seen = new Set<string>();
  for (const v of value) {
    if (!record(v) || !validCoordinates(v) ||
      typeof v.id !== "string" || !v.id || seen.has(v.id) ||
      typeof v.slug !== "string" || !validSlug(v.slug) ||
      typeof v.name !== "string" || typeof v.city_name !== "string" ||
      typeof v.country_code !== "string" || !/^[A-Z]{2}$/.test(v.country_code) ||
      typeof v.address !== "string" || !inRange(v.distance_m,0,250001)) return null;
    seen.add(v.id);
    rows.push({id:v.id,slug:v.slug,name:v.name,city_name:v.city_name,country_code:v.country_code,
      address:v.address,latitude:v.latitude,longitude:v.longitude,distance_m:v.distance_m});
  }
  return rows.sort((a,b)=>a.distance_m-b.distance_m || a.id.localeCompare(b.id));
}
export function formatDistance(metres: number) {
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${new Intl.NumberFormat("en-GB",{maximumFractionDigits:1}).format(metres/1000)} km`;
}
export function countryName(code: string) {
  try { return new Intl.DisplayNames(["en"],{type:"region"}).of(code) || code; } catch { return code; }
}
export function directionsHref(point: Coordinates) {
  const params = new URLSearchParams({api:"1",destination:`${point.latitude},${point.longitude}`});
  return "https://www.google.com/maps/dir/?" + params.toString();
}
/** Keep nearby markers on the same world copy when crossing the antimeridian. */
export function longitudeNear(longitude: number, reference: number) {
  return reference + ((((longitude-reference+180)%360)+360)%360)-180;
}
export function wrapLongitude(longitude: number) {
  return ((longitude+180)%360+360)%360-180;
}
