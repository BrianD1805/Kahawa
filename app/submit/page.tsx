import type {Metadata} from "next";
import Link from "next/link";
import {InnerPage} from "@/components/inner-page";
import {getIdentity} from "@/lib/auth/server";
import {countriesFor} from "@/lib/listing-server";
import {ListingForm} from "@/components/listings/listing-form";
import {submitShop} from "@/lib/listing-actions";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Add a coffee shop",description:"Share a favourite coffee shop with the Kahawa community."};
export default async function Submit(){
  const who=await getIdentity();
  const countries=who.status==="authenticated"?await countriesFor(who.supabase):null;
  return <InnerPage kicker="Share the good stuff" title="Add a coffee shop" description="Know a coffee shop worth discovering? Help us build a directory of great places to drink coffee.">
    {who.status==="anonymous"?<section className="surface"><h2>Sign in to suggest a coffee shop</h2><p>A verified community account is required to prevent spam. We review every suggestion before it appears in the directory.</p><div className="listing-buttons"><Link href="/login" className="btn btn-primary">Sign in</Link><Link href="/register" className="btn btn-outline">Create an account</Link></div></section>:who.status==="unconfigured"||!countries?<p className="surface" role="alert">Submissions are temporarily unavailable. Please try again later.</p>:<><p className="surface">Check the <Link className="text-link" href="/coffee-shops">directory</Link> first to avoid duplicates. Your suggestion is free and will be reviewed before publication. You can track its status in <Link className="text-link" href="/account/submissions">My submissions</Link>.</p><ListingForm countries={countries} action={submitShop}/></>}
  </InnerPage>;
}
