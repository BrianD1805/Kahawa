export const PAGE_SIZE = 12;
export const MAX_PAGE = 1001;
export type SearchParams = Record<string, string | string[] | undefined>;
export type Filters = { name: string; country: string; city: string; page: number };
const first = (value: string | string[] | undefined) => typeof value === "string" ? value : "";
const text = (value: string | string[] | undefined) => first(value).trim().slice(0, 120);
export function parseFilters(values: SearchParams): Filters {
  const code = first(values.country).trim().toUpperCase();
  const rawPage = first(values.page);
  const page = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  return {
    name: text(values.name),
    city: text(values.city),
    country: /^[A-Z]{2}$/.test(code) ? code : "",
    page: Math.min(MAX_PAGE, Math.max(1, Number.isSafeInteger(page) ? page : 1)),
  };
}
export function directoryHref(filters: Filters, page = filters.page) {
  const query = new URLSearchParams();
  if (filters.name) query.set("name", filters.name);
  if (filters.country) query.set("country", filters.country);
  if (filters.city) query.set("city", filters.city);
  if (page > 1) query.set("page", String(page));
  const suffix = query.toString();
  return "/coffee-shops" + (suffix ? "?" + suffix : "");
}
export function validSlug(slug: string) {
  return slug.length <= 160 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
export function safeHttpsUrl(url: string | null | undefined) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : null;
  } catch { return null; }
}
export function safeWebsiteUrl(url: string | null | undefined) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") && !parsed.username && !parsed.password ? parsed.href : null;
  } catch { return null; }
}
