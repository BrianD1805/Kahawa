import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PwaProvider } from "@/components/install";
import Script from "next/script";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s | Kahawa" },
  description: SITE.description,
  applicationName: "Kahawa",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{url:"/icons/favicon-32.png", sizes:"32x32", type:"image/png"}, {url:"/icons/icon-192.png", sizes:"192x192", type:"image/png"}], apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable:true, title:"Kahawa", statusBarStyle:"default" },
  openGraph: { title:SITE.title, description:SITE.description, siteName:"Kahawa", type:"website", url:SITE.url, images: [{url:"/images/hero.webp", width:1200, height:800, alt:"An espresso in a ceramic cup in a warmly lit café"}] },
  twitter: { card:"summary_large_image", title:SITE.title, description:SITE.description, images:["/images/hero.webp"] },
};
export const viewport: Viewport = { width:"device-width", initialScale:1, themeColor:"#543321" };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a><Script src="/install-prompt.js" strategy="beforeInteractive"/><PwaProvider><Header/><main id="main-content">{children}</main><Footer/></PwaProvider></body></html>;
}
