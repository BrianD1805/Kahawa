import Link from "next/link";
import { ArrowRight, MapPin, Navigation } from "lucide-react";
import { countryName, directionsHref, formatDistance, type NearbyShop } from "@/lib/nearby";
export function NearbyResult({shop,rank,compact=false}:{shop:NearbyShop;rank:number;compact?:boolean}) {
  return <article className={`nearby-result${compact?" nearby-result-compact":""}`}>
    <div className="nearby-result-rank" aria-label={`Result ${rank}`}>{rank}</div>
    <div className="nearby-result-info">
      <h3><Link href={`/coffee-shops/${shop.slug}`}>{shop.name}</Link></h3>
      <p className="shop-location"><MapPin size={15} aria-hidden="true"/>{shop.city_name}, {countryName(shop.country_code)}</p>
      {shop.address && <p className="nearby-address">{shop.address}</p>}
    </div>
    <div className="nearby-result-actions">
      <strong className="nearby-distance">{formatDistance(shop.distance_m)}</strong>
      <Link className="text-link" href={`/coffee-shops/${shop.slug}`}>View coffee shop <ArrowRight size={16}/></Link>
      <a className="btn btn-outline nearby-directions" href={directionsHref(shop)} target="_blank" rel="noopener noreferrer"><Navigation size={15}/> Directions</a>
    </div>
  </article>;
}
