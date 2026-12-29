import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock, Globe2, MapPin, Phone, Check, WifiOff, Navigation } from "lucide-react";
import { getShop } from "@/lib/public-directory";
import { safeHttpsUrl, safeWebsiteUrl } from "@/lib/directory-filters";
import { directionsHref, validCoordinates } from "@/lib/nearby";
import { ShopPhoto } from "@/components/directory/photo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{slug: string}> };
export async function generateMetadata({params}: Props):Promise<Metadata> {
  const result = await getShop((await params).slug);
  if (result.status!=="ready") return {title:"Coffee shop",robots:{index:false,follow:false}};
  const s = result.shop;
  const description = s.description.trim().slice(0, 155) || `Discover ${s.name} in ${s.city_name}, ${s.country_name}.`;
  const image = safeHttpsUrl(s.photos?.[0]?.url);
  const canonical = `/coffee-shops/${s.slug}`;
  return {title:s.name,description,alternates:{canonical},openGraph:{title:s.name,description,url:canonical,type:"website",...(image?{images:[image]}:{})}};
}

export default async function ShopPage({params}: Props) {
  const {slug} = await params;
  const result = await getShop(slug);
  if (result.status === "missing") notFound();
  if (result.status === "unavailable") return <div className="inner-page wrap">
    <Link className="back-link" href="/coffee-shops"><ArrowLeft size={16}/> Coffee shops</Link>
    <div className="directory-empty"><WifiOff size={38}/><h1>This coffee shop is temporarily unavailable.</h1><p>Please try again shortly.</p><a className="btn btn-primary" href={`/coffee-shops/${slug}`}>Try again</a></div>
  </div>;
  const s = result.shop;
  const photos = (s.photos ?? []).filter(p=>safeHttpsUrl(p.url));
  const website = safeWebsiteUrl(s.website_url);
  const address = [s.address,s.city_name,s.region,s.postcode,s.country_name].filter(Boolean).join(", ");
  const phone = s.phone?.trim();
  const telephone = phone && /^[+\d\s().-]+$/.test(phone) ? phone.replace(/[^+\d]/g,"") : null;
  const facilities = (s.facilities ?? []).map(f=>f.trim()).filter(Boolean);
  return <article className="inner-page wrap shop-profile">
    <Link className="back-link" href="/coffee-shops"><ArrowLeft size={16}/> Coffee shops</Link>
    <div className="shop-profile-heading">
      <p className="shop-location"><MapPin size={18} aria-hidden="true"/><Link href={`/coffee-shops?country=${s.country_code}`}>{s.city_name}, {s.country_name}</Link></p>
      <h1>{s.name}<span className="accent">.</span></h1>
    </div>
    <div className="shop-profile-layout">
      <div className="shop-profile-main">
        <ShopPhoto key={photos[0]?.url ?? "placeholder"} url={photos[0]?.url} alt={photos[0]?.alt || s.name} eager/>
        {photos.length>1 && <div className="shop-gallery">{photos.slice(1).map((p,i)=><ShopPhoto key={`${i}-${p.url}`} url={p.url} alt={p.alt || `${s.name}, photo ${i+2}`}/>)}</div>}
        <section className="shop-profile-section"><h2>About this coffee shop</h2><p className="shop-preserve-lines">{s.description.trim() || "A description has not been added yet."}</p></section>
        <section className="shop-profile-section"><h2>Facilities</h2>{facilities.length?<ul className="shop-facilities">{facilities.map((f,i)=><li key={i}><Check size={16} aria-hidden="true"/>{f}</li>)}</ul>:<p>Facilities have not been listed yet.</p>}</section>
      </div>
      <aside className="shop-visit">
        <section><h2>Plan your visit</h2>
          <div className="shop-detail"><MapPin size={20}/><div><h3>Location</h3><p>{address}</p></div></div>
          {validCoordinates(s)&&<a className="btn btn-outline shop-directions" href={directionsHref(s)} target="_blank" rel="noopener noreferrer"><Navigation size={17}/> Get directions</a>}
          <div className="shop-detail"><Clock size={20}/><div><h3>Opening hours</h3><p className="shop-preserve-lines">{s.opening_hours.trim() || "Opening hours have not been provided."}</p>{s.time_zone && <p className="shop-timezone">{s.time_zone}</p>}</div></div>
          {phone && <div className="shop-detail"><Phone size={20}/><div><h3>Telephone</h3>{telephone ? <a href={`tel:${telephone}`}>{phone}</a>:<p>{phone}</p>}</div></div>}
          {website && <a className="btn btn-primary shop-website" href={website} target="_blank" rel="noopener noreferrer"><Globe2 size={17}/> Visit website <ArrowUpRight size={15}/></a>}
        </section>
      </aside>
    </div>
  </article>;
}
