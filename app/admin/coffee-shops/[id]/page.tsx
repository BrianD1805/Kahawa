import Link from "next/link";
import {notFound} from "next/navigation";
import {AdminShell,MigrationError} from "@/components/listings/admin-shell";
import {ListingForm} from "@/components/listings/listing-form";
import {ActionForm} from "@/components/listings/action-form";
import {requireAdmin,countriesFor,SHOP_SELECT,shopFormValues} from "@/lib/listing-server";
import {saveShop,addPhoto,removePhoto} from "@/lib/listing-actions";
import {isUuid,safeHttpUrl} from "@/lib/listing";
export const dynamic="force-dynamic";
export const metadata={title:"Edit coffee shop",robots:{index:false,follow:false}};
export default async function EditShop({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{saved?:string;photo?:string}>}){
  const who=await requireAdmin(),{id}=await params,p=await searchParams;if(!isUuid(id))notFound();
  const [shop,photos,countries]=await Promise.all([who.supabase.from("coffee_shops").select(SHOP_SELECT).eq("id",id).maybeSingle(),who.supabase.from("coffee_shop_photos").select("id,image_url,alt_text,sort_order").eq("shop_id",id).order("sort_order").limit(20),countriesFor(who.supabase)]);
  if(shop.error||photos.error||!countries)return <AdminShell title="Edit coffee shop"><MigrationError/></AdminShell>;
  if(!shop.data)notFound();const s=shop.data;
  return <AdminShell title={s.name} description="Edit the listing, choose its publication status and manage its photographs.">
    {p.saved==="1"&&<p className="auth-message auth-success" role="status">Coffee shop saved.</p>}
    {s.status==="published"&&<p><Link className="text-link" href={"/coffee-shops/"+s.slug}>View live coffee shop</Link></p>}
    <ListingForm key={s.updated_at} countries={countries} action={saveShop} admin shopId={id} updatedAt={s.updated_at} initial={shopFormValues(s)} status={s.status} tier={s.listing_tier}/>
    <section className="listing-panel listing-photos"><h2>Photographs ({photos.data?.length??0}/20)</h2><p>Upload only public business images you have permission to use. JPEG, PNG or WebP, up to 1.5 MB each. The first image is used in the directory.</p>
      {p.photo&&["added","removed"].includes(p.photo)&&<p className="auth-message auth-success" role="status">Photograph {p.photo}.</p>}
      {photos.data?.length?<div className="listing-photo-grid">{photos.data.map((photo,i)=><div key={photo.id} className="listing-photo">
        {safeHttpUrl(photo.image_url,true)&&<img src={photo.image_url} alt={photo.alt_text||s.name} loading="lazy" referrerPolicy="no-referrer"/>}
        <p>{i===0?"Main photograph":photo.alt_text||"Gallery photograph"}</p><ActionForm action={removePhoto} label="Remove from listing" buttonClass="btn btn-outline"><input type="hidden" name="shop_id" value={id}/><input type="hidden" name="photo_id" value={photo.id}/></ActionForm>
      </div>)}</div>:<p className="muted">No photographs yet.</p>}
      {(photos.data?.length??0)<20&&<ActionForm action={addPhoto} label="Add photograph"><input type="hidden" name="shop_id" value={id}/><div className="listing-fields"><label>Upload image<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><label>Or existing HTTPS image URL<input name="image_url" type="url" maxLength={2048}/></label><label className="listing-wide">Image description (alt text)<input name="alt_text" maxLength={180}/></label></div></ActionForm>}
      <p className="muted">Removing a photograph here removes it from the listing, not from Storage. Uploaded images are public by URL, including before publishing. Do not upload private or sensitive content.</p>
    </section>
  </AdminShell>;
}
