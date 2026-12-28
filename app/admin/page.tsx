import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Coffee, Database, LogOut, ShieldCheck, Users } from "lucide-react";
import { getIdentity, checkAdmin } from "@/lib/auth/server";
import { signOut } from "@/lib/auth/actions";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Administration",robots:{index:false,follow:false}};
export default async function Admin() {
  const identity = await getIdentity();
  if(identity.status === "anonymous") redirect("/login");
  if(identity.status === "unconfigured") return <AuthShell title="Administration" description="Manage the Kahawa community."><Unconfigured/></AuthShell>;
  const role = await checkAdmin(identity.supabase);
  // Fail closed before any admin queries or rendering. RLS independently
  // protects all profile rows and no privileged key is present.
  if (!role.allowed) return <AuthShell title="Administration" description="This area is restricted to authorised administrators.">
    <div className="auth-message auth-warning" role="status">{role.unavailable ? "Administrator access could not be verified. Check the database setup." : "Your account does not have administrator access."}</div>
    <Link className="btn btn-primary" href="/account">Back to my account</Link>
  </AuthShell>;
  const members = await identity.supabase.from("profiles").select("id,display_name,created_at",{count:"exact"}).order("created_at",{ascending:false}).limit(20);
  return <section className="admin-section wrap">
    <div className="admin-heading">
      <div><span className="eyebrow"><ShieldCheck size={17}/> Administration</span><h1>Dashboard<span className="accent">.</span></h1><p>Manage your Kahawa community.</p></div>
      <div className="admin-actions"><Link className="btn btn-outline" href="/account">My account</Link><form action={signOut}><button className="btn btn-outline" type="submit"><LogOut size={16}/> Sign out</button></form></div>
    </div>
    <div className="admin-stats">
      <div className="admin-stat"><Users size={22}/><span>Registered profiles</span><strong>{members.error ? "—" : members.count ?? "—"}</strong></div>
      <div className="admin-stat"><Database size={22}/><span>Database</span><strong className="stat-text">{members.error ? "Unavailable" : "Connected"}</strong></div>
      <div className="admin-stat"><ShieldCheck size={22}/><span>Access</span><strong className="stat-text">Administrator</strong></div>
    </div>
    <div className="admin-layout">
      <section className="admin-card"><div className="admin-card-title"><h2>Recent members</h2><span>Latest 20 profiles</span></div>
      {members.error ? <div className="auth-message auth-error" role="alert">The profiles table could not be read. Check the migration and database policies.</div> : members.data?.length ? <div className="admin-member-table"><table><thead><tr><th scope="col">Display name</th><th scope="col">Joined</th></tr></thead><tbody>{members.data.map(member=><tr key={member.id}><td>{member.display_name}</td><td>{new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(member.created_at))}</td></tr>)}</tbody></table></div> : <p>No profiles found.</p>}
      </section>
      <section className="admin-card"><Coffee size={25}/><h2>Content management</h2><p>The directory, journal and coffee bean reviews will be connected in upcoming builds.</p><div className="admin-quick-links"><Link href="/coffee-shops">View coffee shop directory <ArrowUpRight size={16}/></Link><Link href="/blog">View the journal <ArrowUpRight size={16}/></Link></div></section>
    </div>
  </section>;
}
