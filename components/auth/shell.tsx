import Link from "next/link";
import { Bean } from "@/components/brand";
export function AuthShell({title,description,children}:{title:string;description:string;children:React.ReactNode}) {
  return <section className="auth-shell wrap">
    <div className="auth-intro">
      <div className="auth-symbol"><Bean /></div>
      <h1>{title}<span className="accent">.</span></h1>
      <p>{description}</p>
    </div>
    <div className="auth-panel">{children}</div>
  </section>;
}
export function Unconfigured() {
  return <div className="auth-message auth-warning">
    <strong>Account services are not connected yet.</strong>
    <p>We're preparing the Kahawa community. Please check back soon.</p>
    <Link className="text-link" href="/">Return to the homepage</Link>
  </div>;
}
