import Link from "next/link";
import {AdminShell,MigrationError} from "@/components/listings/admin-shell";
import {CountrySelect} from "@/components/listings/listing-form";
import {ActionForm} from "@/components/listings/action-form";
import {requireAdmin,countriesFor} from "@/lib/listing-server";
import {saveCity} from "@/lib/listing-actions";
import {isUuid} from "@/lib/listing";
export const dynamic="force-dynamic";
export const metadata={title:"Manage locations",robots:{index:false,follow:false}};
export default async function Locations({searchParams}:{searchParams:Promise<{country?:string;edit?:string;saved?:string;page?:string}>}){
  const who=await requireAdmin(),p=await searchParams,countries=await countriesFor(who.supabase);
  if(!countries)return <AdminShell title="Locations"><MigrationError/></AdminShell>;
  const code=countries.some(c=>c.code===p.country)?p.country!:"KE",page=Math.max(1,Math.min(10000,Math.floor(Number(p.page)||1)));
  const [rows,edit]=await Promise.all([who.supabase.from("cities").select("id,name,region",{count:"exact"}).eq("country_code",code).order("name").order("id").range((page-1)*30,page*30-1),p.edit&&isUuid(p.edit)?who.supabase.from("cities").select("id,name,region").eq("country_code",code).eq("id",p.edit).maybeSingle():Promise.resolve(null)]);
  return <AdminShell title="Locations" description="Manage cities and regions within our worldwide country reference list.">
    {p.saved==="1"&&<p className="auth-message auth-success" role="status">City saved.</p>}
    <form className="listing-filter" method="get"><label>Country<CountrySelect countries={countries} value={code} name="country"/></label><button className="btn btn-primary" type="submit">View cities</button></form>
    {rows.error||edit?.error?<MigrationError/>:<><section className="listing-panel"><h2>{edit?.data?"Edit city":"Add city"}</h2><ActionForm key={edit?.data?.id??code} action={saveCity} label="Save city"><input type="hidden" name="country_code" value={code}/>{edit?.data&&<input type="hidden" name="city_id" value={edit.data.id}/>}<div className="listing-fields"><label>City / town<input name="name" required maxLength={120} defaultValue={edit?.data?.name??""}/></label><label>Region<input name="region" maxLength={120} defaultValue={edit?.data?.region??""}/></label></div></ActionForm>{edit?.data&&<><p className="muted">Renaming a city changes its name on all existing listings in that city.</p><Link href={"/admin/locations?country="+code}>Cancel edit</Link></>}</section>
    <div className="admin-member-table listing-table"><table><thead><tr><th>City</th><th>Region</th><th>Manage</th></tr></thead><tbody>{rows.data?.map(city=><tr key={city.id}><td>{city.name}</td><td>{city.region||"—"}</td><td><Link href={"/admin/locations?country="+code+"&edit="+city.id}>Edit</Link></td></tr>)}</tbody></table></div>{!rows.data?.length&&<p>No cities yet in this country.</p>}<div className="listing-buttons">{page>1&&<Link href={"/admin/locations?country="+code+"&page="+(page-1)}>Previous</Link>}{(rows.count??0)>page*30&&<Link href={"/admin/locations?country="+code+"&page="+(page+1)}>Next</Link>}</div></>}
    <p className="muted">Country codes are fixed worldwide references. Cities can also be created automatically when a shop is saved.</p>
  </AdminShell>;
}
