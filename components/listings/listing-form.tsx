"use client";
import dynamic from "next/dynamic";
import {useState} from "react";
import {MapPin} from "lucide-react";
import {ActionForm} from "./action-form";
import {listingFields,type CountryOption,type Listing,type ListingState} from "@/lib/listing";
const Map=dynamic(()=>import("./location-map"),{ssr:false,loading:()=> <p>Loading map…</p>});
type Props={countries:CountryOption[];initial?:Partial<Listing>;action:(s:ListingState,f:FormData)=>Promise<ListingState>;admin?:boolean;shopId?:string;submissionId?:string;updatedAt?:string;status?:string;tier?:string};
export function CountrySelect({countries,value,name="country_code",required=true,onChange}:{countries:CountryOption[];value?:string;name?:string;required?:boolean;onChange?:(s:string)=>void}){
  return <select aria-label="Country" name={name} required={required} {...(onChange?{value:value??""}:{defaultValue:value??""})} onChange={e=>onChange?.(e.target.value)}><option value="">Select a country</option><optgroup label="Africa">{countries.filter(c=>c.africa_priority).map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</optgroup><optgroup label="Other countries and territories">{countries.filter(c=>!c.africa_priority).map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</optgroup></select>;
}
export function ListingForm({countries,initial={},action,admin=false,shopId,submissionId,updatedAt,status="draft",tier="basic"}:Props){
  const [lat,setLat]=useState(initial.latitude?.toString()??""),[lon,setLon]=useState(initial.longitude?.toString()??""),[map,setMap]=useState(false);
  const [selectedStatus,setSelectedStatus]=useState(submissionId?"published":status);
  const [values,setValues]=useState<Partial<Listing>>(initial),[selectedTier,setSelectedTier]=useState(tier),[confirmed,setConfirmed]=useState(false);
  const change=(name:keyof typeof listingFields,value:string)=>setValues(old=>({...old,[name]:value}));
  const text=(name:keyof typeof listingFields,label:string,required=false,type="text")=><label>{label}<input name={name} type={type} maxLength={listingFields[name]} value={values[name]??""} onChange={e=>change(name,e.target.value)} required={required}/></label>;
  return <ActionForm action={action} label={submissionId?"Approve and publish":admin?(shopId?"Save changes":"Create coffee shop"):"Submit for review"}>
    {shopId&&<input type="hidden" name="shop_id" value={shopId}/>}
    {updatedAt&&<input type="hidden" name="updated_at" value={updatedAt}/>}
    {submissionId&&<input type="hidden" name="submission_id" value={submissionId}/>}
    <section className="listing-panel"><h2>Shop details</h2><div className="listing-fields">
      {text("name","Coffee shop name",true)}<label>Country<CountrySelect countries={countries} value={values.country_code} onChange={v=>change("country_code",v)}/></label>
      {text("city","City or town",true)}{text("region","Region / county / state")}
      <label className="listing-wide">Street address<input name="address" maxLength={500} value={values.address??""} onChange={e=>change("address",e.target.value)}/></label>
      {text("postcode","Postcode / postal code")}{text("phone","Public business phone")}
      <label className="listing-wide">Business website<input name="website_url" type="url" maxLength={2048} placeholder="https://" value={values.website_url??""} onChange={e=>change("website_url",e.target.value)}/></label>
      <label className="listing-wide">Description<textarea name="description" rows={5} maxLength={5000} value={values.description??""} onChange={e=>change("description",e.target.value)}/></label>
      <label className="listing-wide">Opening hours<textarea name="opening_hours" rows={3} maxLength={1500} value={values.opening_hours??""} onChange={e=>change("opening_hours",e.target.value)} placeholder="Mon–Fri: 8am–5pm"/></label>
      <label className="listing-wide">Facilities (separate with commas)<input name="facilities" maxLength={2500} value={values.facilities??""} onChange={e=>change("facilities",e.target.value)} placeholder="Wi-Fi, outdoor seating, accessible entrance"/></label>
      {text("currency_code","Currency code (optional)")}{text("time_zone","Time zone (optional)")}
    </div></section>
    <section className="listing-panel"><h2><MapPin size={20}/> Map location</h2><p className="muted">Select the actual shop location, not your current location. Both coordinates are required to publish; submissions and drafts can leave them blank.</p>
      <div className="listing-fields"><label>Latitude<input type="number" step="any" min="-90" max="90" name="latitude" value={lat} onChange={e=>setLat(e.target.value)} required={admin&&selectedStatus==="published"}/></label><label>Longitude<input type="number" step="any" min="-180" max="180" name="longitude" value={lon} onChange={e=>setLon(e.target.value)} required={admin&&selectedStatus==="published"}/></label></div>
      <div className="listing-buttons"><button type="button" className="btn btn-outline" onClick={()=>setMap(!map)}>{map?"Hide map":"Choose on map"}</button><button type="button" className="btn btn-outline" onClick={()=>{setLat("");setLon("");}}>Clear coordinates</button></div>
      {map&&<><Map lat={lat&&Number.isFinite(Number(lat))&&Math.abs(Number(lat))<=90?Number(lat):null} lon={lon&&Number.isFinite(Number(lon))&&Math.abs(Number(lon))<=180?Number(lon):null} onPick={(a,b)=>{setLat(String(a));setLon(String(b));}}/><p className="muted">Map tiles are supplied by the map provider for the area displayed.</p></>}
    </section>
    {admin?<section className="listing-panel"><h2>Publication</h2><div className="listing-fields"><label>Listing status<select aria-label="Listing status" name="status" value={selectedStatus} onChange={e=>setSelectedStatus(e.target.value)}>{!submissionId&&<option value="draft">Draft — hidden</option>}<option value="published">Published — live</option>{!submissionId&&<option value="archived">Archived — hidden</option>}</select></label><label>Listing tier<select aria-label="Listing tier" name="listing_tier" value={selectedTier} onChange={e=>setSelectedTier(e.target.value)}><option value="basic">Basic (free)</option><option value="premium">Premium</option><option value="featured">Featured</option></select></label></div><p className="muted">Premium and featured are administrative labels for future monetisation. No payments or ranking changes in this release.</p></section>:<label className="listing-confirm"><input type="checkbox" name="confirm" value="yes" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} required/> I confirm these are public business details I am entitled to share. I understand Kahawa will review them before publication.</label>}
  </ActionForm>;
}
