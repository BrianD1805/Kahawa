import Link from "next/link";
import { ArrowLeft, Coffee } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
export default function ShopNotFound() {
  return <InnerPage kicker="Coffee shops" title="Coffee shop not found" description="This listing is unavailable or has not been published.">
    <div className="directory-empty"><Coffee size={40}/><Link href="/coffee-shops" className="btn btn-primary"><ArrowLeft size={17}/> Browse coffee shops</Link></div>
  </InnerPage>;
}
