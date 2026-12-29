import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Kahawa – The Coffee Community", short_name: "Kahawa",
    description: "Discover. Sip. Share. Find your next favourite cup.",
    start_url: "/", scope: "/", display: "standalone",
    orientation: "any", background_color: "#f7f1e8", theme_color: "#543321",
    lang: "en-GB", dir: "ltr",
    icons: [
      {src:"/icons/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},
      {src:"/icons/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},
      {src:"/icons/maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}
    ],
    shortcuts: [
      {name:"Coffee near me",short_name:"Near me",description:"Find nearby Kahawa coffee shops",url:"/near-me",icons:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"}]},
      {name:"Coffee shops",short_name:"Coffee shops",description:"Explore the coffee shop directory",url:"/coffee-shops",icons:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"}]},
      {name:"The Journal",short_name:"Journal",description:"Read the Kahawa Journal",url:"/blog",icons:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"}]},
      {name:"Add a coffee shop",short_name:"Add a shop",description:"Share your favourite coffee shop",url:"/submit",icons:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"}]}
    ],
    screenshots: [
      {src:"/images/pwa/desktop.png",sizes:"1440x900",type:"image/png",form_factor:"wide",label:"Kahawa homepage on desktop"},
      {src:"/images/pwa/mobile.png",sizes:"390x844",type:"image/png",form_factor:"narrow",label:"Kahawa homepage on mobile"}
    ],
    categories:["food","lifestyle","travel"],
    prefer_related_applications: false,
  };
}
