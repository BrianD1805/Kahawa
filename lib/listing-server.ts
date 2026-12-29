import "server-only";
import { getAdminIdentity } from "@/lib/auth/admin-server";
import { redirect } from "next/navigation";
import type { CountryOption, Listing } from "./listing";
export async function requireAdmin(){const who=await getAdminIdentity();if(who.status!=="authenticated")redirect("/admin/login");return who;}
type Client=Awaited<ReturnType<typeof requireAdmin>>["supabase"];
export async function countriesFor(client:Client):Promise<CountryOption[]|null>{
  const {data,error}=await client.from("countries").select("code,name,africa_priority").order("africa_priority",{ascending:false}).order("name");
  return error?null:data as CountryOption[];
}
export const SHOP_SELECT="id,name,slug,status,listing_tier,country_code,city_id,description,address,postcode,latitude,longitude,website_url,phone,currency_code,time_zone,opening_hours,facilities,updated_at,cities(name,region)";
export function shopFormValues(s: Record<string,unknown>):Partial<Listing>{
  const city=s.cities as {name?:string;region?:string}|null;
  return {...s,city:city?.name??"",region:city?.region??"",facilities:Array.isArray(s.facilities)?s.facilities.join(", "):""} as Partial<Listing>;
}
