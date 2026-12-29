import Link from "next/link";
import {notFound} from "next/navigation";
import {AdminShell,MigrationError} from "@/components/listings/admin-shell";
import {ListingForm} from "@/components/listings/listing-form";
import {ActionForm} from "@/components/listings/action-form";
import {requireAdmin,countriesFor} from "@/lib/listing-server";
import {saveShop,rejectSubmission} from "@/lib/listing-actions";
import {isUuid,type Listing} from "@/lib/listing";
export const dynamic="force-dynamic";
export const metadata={title:"Review submission",robots:{index:false,follow:false}};
export default async function Review({params}:{params:Promise<{id:string}>}){
  const who=await requireAdmin(),{id}=await params;if(!isUuid(id))notFound();
  const [row,countries]=await Promise.all([who.supabase.from("shop_submissions").select("id,payload,status,shop_id,review_note,created_at").eq("id",id).maybeSingle(),countriesFor(who.supabase)]);
  if(row.error||!countries)return <AdminShell title="Review submission"><MigrationError/></AdminShell>;
  if(!row.data)notFound();const s=row.data,p=s.payload as Listing;
  return <AdminShell title={"Review: "+p.name} description={"Submitted "+new Date(s.created_at).toLocaleDateString("en-GB",{timeZone:"UTC"})}>
    {s.status==="pending"?<><p className="surface">Check the business details, verify the location, and check for duplicates in the <Link className="text-link" href={"/admin/coffee-shops?q="+encodeURIComponent(p.name)} target="_blank">existing directory</Link> before publishing. Approval creates a new published listing.</p>
      <ListingForm countries={countries} action={saveShop} admin initial={p} submissionId={s.id} status="published"/>
      <section className="listing-panel"><h2>Reject submission</h2><ActionForm action={rejectSubmission} label="Reject submission" buttonClass="btn btn-outline"><input type="hidden" name="submission_id" value={s.id}/><label>Reason (visible to the submitter)<textarea name="review_note" maxLength={500} rows={3}/></label></ActionForm></section></>:<p className="surface">This submission is {s.status}. {s.review_note}{s.shop_id&&<> <Link className="text-link" href={"/admin/coffee-shops/"+s.shop_id}>Open listing</Link></>}</p>}
  </AdminShell>;
}
