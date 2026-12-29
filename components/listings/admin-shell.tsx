import Link from "next/link";
import {ArrowLeft} from "lucide-react";
export function AdminShell({title,description,children}:{title:string;description?:string;children:React.ReactNode}){
  return <section className="admin-section wrap listing-admin"><Link className="text-link" href="/admin"><ArrowLeft size={16}/> Administration</Link><div className="admin-heading"><div><h1>{title}<span className="accent">.</span></h1>{description&&<p>{description}</p>}</div></div><nav className="listing-admin-nav" aria-label="Directory administration"><Link href="/admin/coffee-shops">Coffee shops</Link><Link href="/admin/coffee-shops/new">Add coffee shop</Link><Link href="/admin/submissions">Submissions</Link><Link href="/admin/locations">Locations</Link></nav>{children}</section>;
}
export function MigrationError(){return <p className="auth-message auth-error" role="alert">The administration data is unavailable. Confirm the Ver-0.007 Supabase migration has been applied, then refresh.</p>;}
