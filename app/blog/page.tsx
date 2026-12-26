import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
export const metadata: Metadata = {title:"The Journal",description:"Coffee stories, culture and discoveries from Kahawa."};
export default function Blog(){return <InnerPage kicker="Coffee culture, wherever you are" title="The Kahawa Journal" description="A place to share coffee stories, discoveries, travel and the people behind a great brew."><div className="empty-state"><BookOpen size={40} strokeWidth={1.4}/><h2>Our first stories are brewing.</h2><p>The journal is being prepared. Published articles will appear here once the editorial system is ready.</p></div></InnerPage>;}
