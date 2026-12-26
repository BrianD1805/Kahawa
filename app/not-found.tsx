import Link from "next/link";
import { InnerPage } from "@/components/inner-page";
export default function NotFound(){return <InnerPage kicker="404" title="A little lost" description="We couldn't find that page."><Link href="/" className="btn btn-primary">Back to the homepage</Link></InnerPage>;}
