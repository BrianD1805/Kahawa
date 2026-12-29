"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Download, Menu, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "./brand";
import { navigation } from "@/lib/site";
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="header-inner">
      <Brand />
      <nav aria-label="Main navigation" className={`main-nav ${open ? "nav-open" : ""}`}>
        {navigation.map(item => <Link onClick={() => setOpen(false)} key={item.href} href={item.href} aria-current={(pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"))) ? "page" : undefined}>{item.label}</Link>)}
        <Link onClick={() => setOpen(false)} className="mobile-add" href="/install">Install Kahawa <Download size={16}/></Link>
        <Link onClick={() => setOpen(false)} className="mobile-add" href="/submit">Add a coffee shop <ArrowUpRight size={16}/></Link>
      </nav>
      <Link href="/submit" className="btn btn-primary header-action">Add a coffee shop <ArrowUpRight size={16}/></Link>
      <button className="menu-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}
