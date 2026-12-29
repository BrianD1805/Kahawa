import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
export const metadata: Metadata = { title: "Coffee shops", description: "Discover independent coffee shops around the world." };
export default function CoffeeShops() {return <InnerPage kicker="Coffee shop directory" title="Find your next favourite" description="From the café around the corner to an espresso bar on your travels."><div className="empty-state"><MapPin size={40} strokeWidth={1.4}/><h2>The directory is on its way.</h2><p>We’re preparing our coffee shop directory, with Africa at its heart and a worldwide reach. Browsing and nearby searches are coming in future releases.</p><Link href="/submit" className="btn btn-primary">Learn about submissions <ArrowRight size={18}/></Link></div></InnerPage>;}
