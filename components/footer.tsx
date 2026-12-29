import Link from "next/link";
import { Brand } from "./brand";
import { InstallApp } from "./install";
import { SITE } from "@/lib/site";
export function Footer() {
  return <footer className="site-footer">
    <div className="footer-main wrap">
      <div><Brand inverse/><p>For the love of good coffee,<br/>wherever you find it.</p></div>
      <div className="footer-links"><Link href="/coffee-shops">Coffee shops</Link><Link href="/near-me">Coffee near me</Link><Link href="/blog">The Journal</Link><Link href="/about">About Kahawa</Link><Link href="/submit">Add a coffee shop</Link><Link href="/account">My account</Link></div>
      <div className="footer-install"><InstallApp /></div>
    </div>
    <div className="footer-bottom wrap"><span>© {new Date().getFullYear()} Kahawa.</span><span>kahawa.blog · Ver-{SITE.version}</span></div>
  </footer>;
}
