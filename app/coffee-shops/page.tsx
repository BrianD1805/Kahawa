import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, LocateFixed, ArrowRight, ArrowLeft, Coffee, Search, WifiOff } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { DirectorySearch } from "@/components/directory/search";
import { ShopPhoto } from "@/components/directory/photo";
import { directoryHref, parseFilters, validSlug, type SearchParams } from "@/lib/directory-filters";
import { getDirectory } from "@/lib/public-directory";

export const dynamic = "force-dynamic";
export async function generateMetadata({searchParams}:{searchParams:Promise<SearchParams>}):Promise<Metadata> {
  const f=parseFilters(await searchParams);
  return { title:"Coffee shops", description:"Find independent coffee shops across Africa and around the world.", alternates:{canonical:"/coffee-shops"},
    robots: f.name || f.city || f.country || f.page > 1 ? {index:false,follow:true} : {index:true,follow:true} };
}

export default async function CoffeeShops({searchParams}:{searchParams:Promise<SearchParams>}) {
  const filters = parseFilters(await searchParams);
  const data = await getDirectory(filters);
  const filtered = Boolean(filters.name || filters.city || filters.country);
  return <InnerPage className="directory-page" kicker="Coffee shop directory" title="Find your next favourite" description="Discover independent cafés across Africa and around the world. Search by country, city or coffee shop name.">
    <div className="directory-nearby-link"><Link href="/near-me" className="btn btn-primary"><LocateFixed size={18}/> Coffee near me</Link><p>Find published coffee shops close to your current or chosen location.</p></div>
    {data.status === "unavailable" ? <div className="directory-empty" role="status"><WifiOff size={38} strokeWidth={1.4}/><h2>The directory is temporarily unavailable.</h2><p>Please try again shortly.</p><a href={directoryHref(filters)} className="btn btn-primary">Try again <ArrowRight size={17}/></a></div> : <>
      <DirectorySearch key={directoryHref(filters)} filters={filters} countries={data.countries}/>
      {data.shops.length ? <>
        <div className="directory-results-heading"><h2>{filtered ? "Search results" : "Explore coffee shops"}</h2><span>Page {filters.page} · {data.shops.length} {data.shops.length===1?"shop":"shops"}</span></div>
        <div className="shop-grid">
          {data.shops.filter(s=>validSlug(s.slug)).map(shop=><Link key={shop.id} href={`/coffee-shops/${shop.slug}`} className="shop-card">
            <ShopPhoto url={shop.photo_url} alt={shop.photo_alt || shop.name}/>
            <div className="shop-card-body">
              <p className="shop-location"><MapPin size={16} aria-hidden="true"/>{shop.city_name}, {shop.country_name}</p>
              <h3>{shop.name}</h3>
              {shop.description && <p className="shop-excerpt">{shop.description}</p>}
              <span className="text-link">View coffee shop <ArrowRight size={17}/></span>
            </div>
          </Link>)}
        </div>
      </> : <div className="directory-empty">
        {filtered || filters.page>1 ? <Search size={39} strokeWidth={1.4}/> : <Coffee size={42} strokeWidth={1.4}/>}
        <h2>{filtered || filters.page > 1 ? "No coffee shops found." : "The first coffee shops are coming."}</h2>
        <p>{filtered || filters.page > 1 ? "Try broadening your search or clearing the filters." : "We're building the directory one great cup at a time. Check back as new coffee shops are published."}</p>
        {filtered || filters.page > 1 ? <Link href="/coffee-shops" className="btn btn-primary">Clear filters <ArrowRight size={17}/></Link> : <Link href="/submit" className="btn btn-primary">Learn about submissions <ArrowRight size={17}/></Link>}
      </div>}
      {(filters.page > 1 || data.hasNext) && <nav className="directory-pagination" aria-label="Directory pagination">
        {filters.page>1 ? <Link href={directoryHref(filters, filters.page-1)} className="btn btn-outline"><ArrowLeft size={16}/> Previous</Link> : <span/>}
        <span>Page {filters.page}</span>
        {data.hasNext ? <Link href={directoryHref(filters, filters.page+1)} className="btn btn-outline">Next <ArrowRight size={16}/></Link> : <span/>}
      </nav>}
    </>}
  </InnerPage>;
}
