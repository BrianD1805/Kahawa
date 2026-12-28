import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Camera, Coffee } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
export const metadata: Metadata={title:"Add a coffee shop", description:"Learn how to share your favourite independent coffee shop with the Kahawa community."};
export default function Submit(){return <InnerPage kicker="Share the good stuff" title="Add a coffee shop" description="Know a coffee shop worth discovering? Help us build a directory of great places to drink coffee."><div className="surface"><h2>Submissions will open soon.</h2><p>Coffee shop submissions and photo uploads will be enabled in a later release. When submissions open, you'll be able to share:</p><ul className="detail-list"><li><MapPin size={20}/> Coffee shop name and location</li><li><Camera size={20}/> Your own photographs of the coffee shop</li><li><Coffee size={20}/> What makes it worth a visit</li></ul><Link href="/coffee-shops" className="btn btn-primary">Visit the directory</Link></div></InnerPage>;}
