import Link from "next/link";
import {redirect} from "next/navigation";
import {getIdentity} from "@/lib/auth/server";
import type {Listing} from "@/lib/listing";
export const dynamic="force-dynamic";
export const metadata={title:"My submissions",robots:{index:false,follow:false}};
export default async function MySubmissions({searchParams}:{searchParams:Promise<{sent?:string;page?:string}>}){
  const who=await getIdentity(),p=await searchParams;if(who.status==="anonymous")redirect("/login");
  if(who.status!=="authenticated")return <section className="wrap account-section"><p>Account services are temporarily unavailable.</p></section>;
  const page=Math.max(1,Math.min(10000,Math.floor(Number(p.page)||1)));
  const {data,error,count}=await who.supabase.from("shop_submissions").select("id,payload,status,review_note,created_at",{count:"exact"}).eq("submitted_by",who.user.id).order("created_at",{ascending:false}).order("id").range((page-1)*25,page*25-1);
  return <section className="wrap account-section"><Link className="text-link" href="/account">My account</Link><h1>My submissions<span className="accent">.</span></h1>
    {p.sent==="1"&&<p role="status" className="auth-message auth-success">Thank you! Your coffee shop has been submitted for review.</p>}
    <Link className="btn btn-primary" href="/submit">Suggest a coffee shop</Link>
    {error?<p className="auth-message auth-error">Submissions are temporarily unavailable.</p>:data?.length?<div className="listing-submission-grid">{data.map(row=>{const detail=row.payload as Listing;return <article className="listing-panel" key={row.id}><h2>{detail.name}</h2><p>{detail.city}, {detail.country_code}</p><span className={"listing-status "+row.status}>{row.status}</span>{row.review_note&&<p>{row.review_note}</p>}<p className="muted">Submitted {new Date(row.created_at).toLocaleDateString("en-GB",{timeZone:"UTC"})}</p></article>;})}</div>:<p>You haven't submitted any coffee shops yet.</p>}
    <div className="listing-buttons">{page>1&&<Link href={"/account/submissions?page="+(page-1)}>Previous</Link>}{(count??0)>page*25&&<Link href={"/account/submissions?page="+(page+1)}>Next</Link>}</div>
  </section>;
}
