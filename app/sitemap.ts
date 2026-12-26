import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["","/coffee-shops","/blog","/about","/submit"].map(path=>({url:`https://kahawa.blog${path}`}));
}
