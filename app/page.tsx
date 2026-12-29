import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Coffee, MapPin, LocateFixed } from "lucide-react";
import { InstallApp } from "@/components/install";
import { Bean } from "@/components/brand";
export default function Home() {
  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-line"/> The good coffee club</span>
        <h1>A world of<br/>good <em className="coffee-word">coffee<span className="accent">.</span></em></h1>
        <p>From your favourite local café to a hidden gem halfway around the world. Discover the places, people and stories behind every great cup.</p>
        <div className="hero-actions">
          <Link href="/near-me" className="btn btn-primary"><LocateFixed size={19}/> Coffee near me</Link>
          <Link href="/coffee-shops" className="text-link">Explore coffee shops <ArrowRight size={17}/></Link>
          <Link href="/blog" className="text-link">Read the journal <ArrowUpRight size={17}/></Link>
        </div>
        <div className="hero-note"><span className="tiny-beans"><Bean/><Bean/><Bean/><Bean/><Bean/></span><span>Great coffee deserves more than stars.</span></div>
        <InstallApp variant="home"/>
      </div>
      <div className="hero-photo">
        <Image src="/images/hero.webp" alt="Fresh espresso in a ceramic cup on a café counter" fill sizes="(max-width: 800px) 100vw, 51vw" priority unoptimized />
        <div className="photo-caption"><span>Discover. Sip. Share.</span><Coffee size={21}/></div>
      </div>
    </section>
    <section className="intro-band">
      <div className="wrap intro-grid">
        <span className="eyebrow pale"><span className="eyebrow-line"/> Made for coffee lovers</span>
        <h2>Good coffee is worth <em>finding.</em></h2>
        <p>Kahawa is a community built around the simple joy of a great cup. Find somewhere new, tell us where you love to go, and discover the stories behind the brew.</p>
      </div>
    </section>
    <section className="discover wrap">
      <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line"/> Explore Kahawa</span><h2>Follow the flavour.</h2></div><ArrowDown className="heading-arrow" size={32} strokeWidth={1.2}/></div>
      <div className="feature-grid">
        <Link href="/coffee-shops" className="feature-card"><MapPin className="feature-icon" strokeWidth={1.5} size={32}/><div><h3>Find a coffee shop</h3><p>Discover independent cafés and coffee spots worth a visit.</p></div><span className="text-link">Explore the directory <ArrowUpRight size={17}/></span></Link>
        <Link href="/blog" className="feature-card"><BookOpen className="feature-icon" strokeWidth={1.5} size={32}/><div><h3>The Kahawa Journal</h3><p>Read about coffee culture, travel, brewing and the people behind the cup.</p></div><span className="text-link">Read the journal <ArrowUpRight size={17}/></span></Link>
        <Link href="/submit" className="feature-card"><Coffee className="feature-icon" strokeWidth={1.5} size={32}/><div><h3>Share your favourite</h3><p>Help others find the local spots you return to time and again.</p></div><span className="text-link">Add a coffee shop <ArrowUpRight size={17}/></span></Link>
      </div>
    </section>
    <section className="rating-section wrap">
      <div><span className="eyebrow"><span className="eyebrow-line"/> The Kahawa bean rating</span><h2>Not stars.<br/><em>Beans.</em></h2></div>
      <div className="rating-right"><div className="large-beans"><Bean/><Bean/><Bean/><Bean/><Bean filled={false}/></div><p>Our coffee bean rating system will help you discover the cafés that really stand out, with separate editorial and community ratings.</p><Link href="/about" className="text-link">About Kahawa <ArrowUpRight size={17}/></Link></div>
    </section>
  </>;
}
