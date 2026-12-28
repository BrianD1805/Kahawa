import type { Metadata } from "next";
import { InstallGuide } from "@/components/install";
import { InnerPage } from "@/components/inner-page";

export const metadata:Metadata = {
  title:"Install Kahawa",
  description:"Install the Kahawa progressive web app and take your coffee community with you.",
};
export default function InstallPage() {
  return <InnerPage kicker="Coffee, wherever you go" title="Install Kahawa" description="Add Kahawa to your phone, tablet or computer for a quick way back to your favourite coffee community.">
    <InstallGuide/>
  </InnerPage>;
}
