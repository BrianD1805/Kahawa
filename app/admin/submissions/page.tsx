import Link from "next/link";
import {AdminShell,MigrationError} from "@/components/listings/admin-shell";
import {requireAdmin} from "@/lib/listing-server";
import type {Listing} from "@/lib/listing";
export const dynamic="force-dynamic";
export const metadata={title:"Coffee shop submissions",robots:{index:false,follow:false}};
export default async function Submissions({searchParams}:{searchParams:Promise<{status?:string;page?:string;reviewed?:string}>}){
  const who=await requireAdmin(),params=await searchParams;
  const status=params.status==="approved"||params.status==="rejected"?params.status:"pending",page=Math.max(1,Math.min(10000,Math.floor(Number(params.page)||1)));
  const {data,error,count}=await who.supabase.from("shop_submissions").select("id,payload,status,created_at,shop_id",{count:"exact"}).eq("status",status).order("created_at",{ascending:false}).order("id").range((page-1)*25,page*25-1);
  return <AdminShell title="Submissions" description="Review suggestions before they become public listings.">
    {params.reviewed==="1"&&<p className="auth-message auth-success" role="status">Submission reviewed.</p>}
    <nav className="listing-buttons">{["pending","approved","rejected"].map(s=><Link className={"btn "+(s===status?"btn-primary":"btn-outline")} key={s} href={"/admin/submissions?status="+s}>{s[0].toUpperCase()+s.slice(1)}</Link>)}</nav>
    {error?<MigrationError/>:data?.length?<><p className="muted">{count??0} {status} submissions</p><div className="admin-member-table listing-table"><table><thead><tr><th>Coffee shop</th><th>Location</th><th>Received</th><th>Action</th></tr></thead><tbody>{data.map(row=>{const p=row.payload as Listing;return <tr key={row.id}><td>{p.name}</td><td>{p.city}, {p.country_code}</td><td>{new Date(row.created_at).toLocaleDateString("en-GB",{timeZone:"UTC"})}</td><td>{status==="pending"?<Link className="text-link" href={"/admin/submissions/"+row.id}>Review</Link>:row.shop_id?<Link href={"/admin/coffee-shops/"+row.shop_id}>View listing</Link>:<Link href={"/admin/submissions/"+row.id}>View decision</Link>}</td></tr>;})}</tbody></table></div><div className="listing-buttons">{page>1&&<Link href={"/admin/submissions?status="+status+"&page="+(page-1)}>Previous</Link>}{(count??0)>page*25&&<Link href={"/admin/submissions?status="+status+"&page="+(page+1)}>Next</Link>}</div></>:<p className="surface">No {status} submissions.</p>}
  </AdminShell>;
}
