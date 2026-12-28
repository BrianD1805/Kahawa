import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {rules:{userAgent:"*",allow:"/",disallow:["/account","/admin","/auth","/login","/register","/forgot-password","/resend-confirmation","/update-password"]},sitemap:"https://kahawa.blog/sitemap.xml"};
}
