import Link from "next/link";
export function Bean({ className = "", filled = true }: { className?: string; filled?: boolean }) {
  return <span aria-hidden="true" className={`bean ${filled ? "bean-filled" : "bean-empty"} ${className}`} />;
}
export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link href="/" aria-label="Kahawa home" className={`brand ${inverse ? "brand-inverse" : ""}`}>
    <span className="brand-mark"><Bean /></span><span>kahawa<span className="brand-dot">.</span></span>
  </Link>;
}
