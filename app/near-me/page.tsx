import type { Metadata } from "next";
import { InnerPage } from "@/components/inner-page";
import { NearbyExplorer } from "@/components/nearby/explorer";

export const metadata: Metadata = {
  title:"Coffee near me",
  description:"Find nearby published Kahawa coffee shops, search by distance and get directions.",
  alternates:{canonical:"/near-me"},
};
export default function NearMe() {
  return <InnerPage className="directory-page nearby-page" kicker="Coffee near me" title="Good coffee, closer" description="Find coffee shops from the Kahawa directory near your location. Discover somewhere new, wherever you are.">
    <NearbyExplorer/>
  </InnerPage>;
}
