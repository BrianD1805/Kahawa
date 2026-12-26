import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Kahawa – The Coffee Community", short_name: "Kahawa",
    description: "Discover. Sip. Share. Find your next favourite cup.",
    start_url: "/", scope: "/", display: "standalone",
    background_color: "#f7f1e8", theme_color: "#543321", lang: "en",
    icons: [
      {src:"/icons/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},
      {src:"/icons/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},
      {src:"/icons/maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}
    ],
    categories:["food","lifestyle","travel"],
  };
}
