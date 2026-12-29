"use client";
import { useState } from "react";
import { Coffee } from "lucide-react";
import { safeHttpsUrl } from "@/lib/directory-filters";

export function ShopPhoto({url, alt, eager = false}: {url?: string | null; alt: string; eager?: boolean}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = safeHttpsUrl(url);
  return <div className="shop-photo">
    {src && src !== failedUrl
      ? /* eslint-disable-next-line @next/next/no-img-element */
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" onError={() => setFailedUrl(src)}/>
      : <div className="shop-photo-placeholder"><Coffee aria-hidden="true" size={44} strokeWidth={1.2}/><span>Photo not available</span></div>}
  </div>;
}
