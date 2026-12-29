import Link from "next/link";
import {AdminShell,MigrationError} from "@/components/listings/admin-shell";
import {requireAdmin,countriesFor} from "@/lib/listing-server";
import {CountrySelect} from "@/components/listings/listing-form";
export const dynamic="force-dynamic";
export const metadata={title:"Manage coffee shops",robots:{index:false,follow:false}};
export default async function Shops({searchParams}:{searchParams:Promise<{q?:string;status?:string;country?:string;page?:string}>}){
  const who=await requireAdmin(),params=await searchParams;
  const q=typeof params.q==="string"?params.q.trim().slice(0,120):"",status=typeof params.status==="string"&&["draft","published","archived"].includes(params.status)?params.status:"",country=typeof params.country==="string"&&/^[A-Z]{2}$/.test(params.country)?params.country:"";
  const page=Math.max(1,Math.min(10000,Math.floor(Number(params.page)||1))),size=25;
  let query=who.supabase.from("coffee_shops").select("id,name,slug,status,listing_tier,country_code,cities(name)",{count:"exact"}).order("name").order("id").range((page-1)*size,page*size-1);
  if(q)query=query.ilike("name","%"+q.replace(/[%_\\]/g,c=>"\\"+c)+"%");
  if(status)query=query.eq("status",status);if(country)query=query.eq("country_code",country);
  const [rows,countries]=await Promise.all([query,countriesFor(who.supabase)]);
  const link=(p:number)=>"/admin/coffee-shops?"+new URLSearchParams({q,status,country,page:String(p)});
  return <AdminShell title="Coffee shops" description="Manage listings without opening Supabase.">
    <div className="listing-toolbar"><Link className="btn btn-primary" href="/admin/coffee-shops/new">Add coffee shop</Link><Link className="btn btn-outline" href="/admin/submissions">Review submissions</Link></div>
    {!countries||rows.error?<MigrationError/>:<><form className="listing-filter" method="get"><label>Shop name<input name="q" defaultValue={q} maxLength={120}/></label><label>Country<CountrySelect countries={countries} name="country" value={country} required={false}/></label><label>Status<select name="status" defaultValue={status}><option value="">All statuses</option><option>draft</option><option>published</option><option>archived</option></select></label><button className="btn btn-primary" type="submit">Filter</button></form>
      <p className="muted">{rows.count??0} listings found</p>
      {rows.data?.length?<div className="admin-member-table listing-table"><table><thead><tr><th>Shop</th><th>Location</th><th>Status</th><th>Tier</th><th>Manage</th></tr></thead><tbody>{rows.data.map(s=><tr key={s.id}><td>{s.name}</td><td>{(s.cities as unknown as {name:string}|null)?.name}, {s.country_code}</td><td><span className={"listing-status "+s.status}>{s.status}</span></td><td>{s.listing_tier}</td><td><Link className="text-link" href={"/admin/coffee-shops/"+s.id}>Edit</Link>{s.status==="published"&&<> · <Link href={"/coffee-shops/"+s.slug}>View</Link></>}</td></tr>)}</tbody></table></div>:<p className="surface">No matching coffee shops. Add a shop or change the filters.</p>}
      <div className="listing-buttons">{page>1&&<Link className="btn btn-outline" href={link(page-1)}>Previous</Link>}{(rows.count??0)>page*size&&<Link className="btn btn-outline" href={link(page+1)}>Next</Link>}</div></>}
  </AdminShell>;
}
