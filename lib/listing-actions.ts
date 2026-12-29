"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { getAdminIdentity } from "@/lib/auth/admin-server";
import { getIdentity } from "@/lib/auth/server";
import { field,parseListing,isUuid,safeHttpUrl,PHOTO_LIMIT,imageExtension,type ListingState } from "@/lib/listing";
const denied={error:"Your session has expired. Sign in again before saving."};
const failed={error:"The change could not be saved. Check the information and Ver-0.007 SQL migration, then try again."};
export async function submitShop(_:ListingState,f:FormData):Promise<ListingState>{
  const who=await getIdentity();
  if(who.status!=="authenticated")return denied;
  const p=parseListing(f);if("error" in p)return p;
  if(field(f,"confirm")!=="yes")return {error:"Confirm that you have permission to share the information."};
  const {error}=await who.supabase.rpc("submit_kahawa_shop",{p:p.listing});
  if(error)return {error:error.code==="23505"?"You already have a pending submission for this shop.":error.code==="22023"?"Submission limit reached or invalid details. You can submit up to 5 shops per day and have up to 10 pending.":failed.error};
  redirect("/account/submissions?sent=1");
}
export async function saveShop(_:ListingState,f:FormData):Promise<ListingState>{
  const who=await getAdminIdentity();if(who.status!=="authenticated")return denied;
  const id=field(f,"shop_id"),submission=field(f,"submission_id"),stamp=field(f,"updated_at");
  if((id&&!isUuid(id))||(submission&&!isUuid(submission))||(id&&!stamp))return {error:"Invalid listing. Refresh before saving."};
  const status=field(f,"status"),tier=field(f,"listing_tier");
  if(!["draft","published","archived"].includes(status)||!["basic","premium","featured"].includes(tier)||(submission&&status!=="published"))return {error:"Choose a valid listing status and tier."};
  const p=parseListing(f,status==="published");if("error" in p)return p;
  const {data,error}=await who.supabase.rpc("admin_save_kahawa_shop",{p:p.listing,p_status:status,p_tier:tier,p_shop:id||null,p_submission:submission||null,p_expected:stamp||null});
  if(error||typeof data!=="string"||!isUuid(data))return error?.code==="40001"?{error:"This listing was changed elsewhere. Refresh before saving again."}:failed;
  revalidatePath("/coffee-shops");revalidatePath("/near-me");revalidatePath("/admin/coffee-shops");
  redirect("/admin/coffee-shops/"+data+"?saved=1");
}
export async function rejectSubmission(_:ListingState,f:FormData):Promise<ListingState>{
  const who=await getAdminIdentity();if(who.status!=="authenticated")return denied;
  const id=field(f,"submission_id"),note=field(f,"review_note");
  if(!isUuid(id)||note.length>500)return {error:"Invalid submission or review note."};
  const {error}=await who.supabase.rpc("admin_reject_kahawa_submission",{p_id:id,p_note:note});
  if(error)return failed;
  redirect("/admin/submissions?reviewed=1");
}
export async function saveCity(_:ListingState,f:FormData):Promise<ListingState>{
  const who=await getAdminIdentity();if(who.status!=="authenticated")return denied;
  const id=field(f,"city_id"),name=field(f,"name"),region=field(f,"region"),code=field(f,"country_code");
  if(!name||name.length>120||region.length>120||!/^[A-Z]{2}$/.test(code)||(id&&!isUuid(id)))return {error:"Enter a valid country and city name."};
  const result=id?await who.supabase.from("cities").update({name,region}).eq("id",id).eq("country_code",code).select("id").maybeSingle():await who.supabase.from("cities").insert({country_code:code,name,region}).select("id").single();
  if(result.error||!result.data)return {error:result.error?.code==="23505"?"This city and region already exist.":failed.error};
  revalidatePath("/coffee-shops");redirect("/admin/locations?country="+code+"&saved=1");
}
export async function addPhoto(_:ListingState,f:FormData):Promise<ListingState>{
  const who=await getAdminIdentity();if(who.status!=="authenticated")return denied;
  const id=field(f,"shop_id"),alt=field(f,"alt_text"),url=field(f,"image_url"),file=f.get("photo");
  if(!isUuid(id)||alt.length>180)return failed;
  let photoUrl=url;let uploaded:string|null=null;
  const bucket=who.supabase.storage.from("kahawa-shop-photos");
  if(file instanceof File&&file.size>0){
    if(url)return {error:"Choose a file or enter a URL, not both."};
    if(file.size>PHOTO_LIMIT)return {error:"Choose a photograph smaller than 1.5 MB."};
    const bytes=new Uint8Array(await file.arrayBuffer()),ext=imageExtension(bytes,file.type);
    if(!ext)return {error:"Choose a valid JPEG, PNG or WebP image."};
    uploaded=id+"/"+randomUUID()+"."+ext;
    const {error}=await bucket.upload(uploaded,bytes,{contentType:file.type,upsert:false,cacheControl:"3600"});
    if(error)return {error:"Photo upload failed. Check the Storage bucket and permissions."};
    photoUrl=bucket.getPublicUrl(uploaded).data.publicUrl;
  }
  if(!safeHttpUrl(photoUrl,true)){if(uploaded)await bucket.remove([uploaded]);return {error:"Choose a photograph or supply a valid HTTPS image URL."};}
  const {error}=await who.supabase.rpc("admin_add_kahawa_photo",{p_shop:id,p_url:photoUrl,p_alt:alt});
  if(error){if(uploaded)await bucket.remove([uploaded]);return {error:"Could not attach the photograph. Each shop can have up to 20 images."};}
  revalidatePath("/coffee-shops");redirect("/admin/coffee-shops/"+id+"?photo=added");
}
export async function removePhoto(_:ListingState,f:FormData):Promise<ListingState>{
  const who=await getAdminIdentity();if(who.status!=="authenticated")return denied;
  const id=field(f,"shop_id"),photo=field(f,"photo_id");
  if(!isUuid(id)||!isUuid(photo))return failed;
  const {data,error}=await who.supabase.from("coffee_shop_photos").delete().eq("id",photo).eq("shop_id",id).select("id").maybeSingle();
  if(error||!data)return failed;
  revalidatePath("/coffee-shops");redirect("/admin/coffee-shops/"+id+"?photo=removed");
}
