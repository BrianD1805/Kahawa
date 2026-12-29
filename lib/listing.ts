export const listingFields = {
  name:160,country_code:2,city:120,region:120,description:5000,address:500,postcode:32,
  website_url:2048,phone:80,currency_code:3,time_zone:100,opening_hours:1500,facilities:2500
} as const;
export type Listing = Record<keyof typeof listingFields,string> & {latitude:number|null;longitude:number|null};
export type CountryOption={code:string;name:string;africa_priority:boolean};
export type ListingState={error?:string;success?:string};
export const isUuid=(s:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export const field=(f:FormData,k:string)=>typeof f.get(k)==="string"?String(f.get(k)).trim():"";
export function safeHttpUrl(s:string,httpsOnly=false){
  try {const u=new URL(s);return (httpsOnly?u.protocol==="https:":["http:","https:"].includes(u.protocol))&&!u.username&&!u.password&&!/\s/.test(s)&&s.length<=2048;}catch{return false;}
}
export function parseListing(f:FormData,published=false):{listing:Listing}|{error:string}{
  const p={...Object.fromEntries(Object.keys(listingFields).map(k=>[k,field(f,k)])),latitude:null,longitude:null} as unknown as Listing;
  for(const [k,max] of Object.entries(listingFields))if(p[k as keyof typeof listingFields].length>max)return {error:"One of the fields is too long."};
  if(!p.name||!p.city||!/^[A-Z]{2}$/.test(p.country_code))return {error:"Enter a shop name, country and city."};
  if(p.website_url&&!safeHttpUrl(p.website_url))return {error:"Enter a complete http:// or https:// website address."};
  p.currency_code=p.currency_code.toUpperCase();
  if(p.currency_code&&!/^[A-Z]{3}$/.test(p.currency_code))return {error:"Use a three-letter currency code, e.g. KES."};
  p.facilities=p.facilities.split(",").map(s=>s.trim()).filter(Boolean).join(", ");
  if(p.facilities.split(",").length>30)return {error:"Enter no more than 30 facilities."};
  const lat=field(f,"latitude"),lon=field(f,"longitude");
  p.latitude=lat?Number(lat):null;p.longitude=lon?Number(lon):null;
  if((p.latitude===null)!==(p.longitude===null)||(p.latitude!==null&&(!Number.isFinite(p.latitude)||Math.abs(p.latitude)>90||!Number.isFinite(p.longitude)||Math.abs(p.longitude!)>180))||(published&&p.latitude===null))
    return {error:"Enter both valid coordinates, or choose a point on the map. Coordinates are required to publish."};
  return {listing:p};
}
export const PHOTO_LIMIT=1500000;
export function imageExtension(bytes:Uint8Array,mime:string){
  if(mime==="image/jpeg"&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return "jpg";
  if(mime==="image/png"&&[137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b))return "png";
  if(mime==="image/webp"&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP")return "webp";
  return null;
}
