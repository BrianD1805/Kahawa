import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["","/coffee-shops","/near-me","/blog","/about","/submit","/install"].map(path=>({url:`https://kahawa.blog${path}`}));
}
