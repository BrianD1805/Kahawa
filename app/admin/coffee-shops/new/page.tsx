import {AdminShell,MigrationError} from "@/components/listings/admin-shell";
import {ListingForm} from "@/components/listings/listing-form";
import {requireAdmin,countriesFor} from "@/lib/listing-server";
import {saveShop} from "@/lib/listing-actions";
export const dynamic="force-dynamic";
export const metadata={title:"Add coffee shop",robots:{index:false,follow:false}};
export default async function NewShop(){
  const who=await requireAdmin(),countries=await countriesFor(who.supabase);
  return <AdminShell title="Add a coffee shop" description="Save as a draft while preparing the listing, or publish when it is ready.">{countries?<ListingForm countries={countries} action={saveShop} admin/>:<MigrationError/>}</AdminShell>;
}
