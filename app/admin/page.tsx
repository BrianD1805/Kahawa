import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Coffee, Database, LogOut, ShieldCheck, Users } from "lucide-react";
import { getAdminIdentity } from "@/lib/auth/admin-server";
import { adminSignOut } from "@/lib/auth/admin-actions";
import { getDirectoryFoundationStatus } from "@/lib/directory";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Administration",robots:{index:false,follow:false}};
export default async function Admin() {
  const identity = await getAdminIdentity();
  if(identity.status !== "authenticated") redirect("/admin/login");
  const [members, directory] = await Promise.all([
    identity.supabase.from("profiles").select("id,display_name,created_at",{count:"exact"}).order("created_at",{ascending:false}).limit(20),
    getDirectoryFoundationStatus(identity.supabase),
  ]);
  return <section className="admin-section wrap">
    <div className="admin-heading">
      <div><span className="eyebrow"><ShieldCheck size={17}/> Administration</span><h1>Dashboard<span className="accent">.</span></h1><p>Manage your Kahawa community.</p></div>
      <div className="admin-actions"><Link className="btn btn-outline" href="/account">My account</Link><form action={adminSignOut}><button className="btn btn-outline" type="submit"><LogOut size={16}/> Admin sign out</button></form></div>
    </div>
    <div className="admin-stats">
      <div className="admin-stat"><Users size={22}/><span>Registered profiles</span><strong>{members.error ? "—" : members.count ?? "—"}</strong></div>
      <div className="admin-stat"><Database size={22}/><span>Database</span><strong className="stat-text">{members.error ? "Unavailable" : "Connected"}</strong></div>
      <div className="admin-stat"><ShieldCheck size={22}/><span>Access</span><strong className="stat-text">Administrator</strong></div>
    </div>
    <section className="admin-card directory-foundation">
      <div className="admin-card-title"><h2><Database size={20}/> Coffee shop database</h2><span>{directory.status === "connected" ? "Connected" : "Setup required"}</span></div>
      {directory.status !== "connected" ? <div className="auth-message auth-error" role="alert">The directory tables could not be read. Run the Ver-0.004 migration in the existing Kahawa Supabase project, then refresh.</div> : <>
        <dl className="directory-grid">
          <div><dt>Countries &amp; territories</dt><dd>{directory.countries}</dd></div>
          <div><dt>African priority entries</dt><dd>{directory.africa}</dd></div>
          <div><dt>Cities</dt><dd>{directory.cities}</dd></div>
          <div><dt>Total coffee shops</dt><dd>{directory.shops}</dd></div>
          <div><dt>Published shops</dt><dd>{directory.published}</dd></div>
          <div><dt>Nearby search</dt><dd className="directory-probe">{directory.nearbyReady ? "Ready" : "Unavailable"}</dd></div>
          <div><dt>Public directory</dt><dd className="directory-probe">{directory.publicDirectoryReady ? "Ready" : "Setup required"}</dd></div>
        </dl>
        {!directory.publicDirectoryReady && <div className="auth-message auth-error" role="alert">The public directory search could not be called. Apply the Ver-0.005 migration and refresh.</div>}
        {!directory.nearbyReady && <div className="auth-message auth-error" role="alert">The geographical search function could not be called. Check the PostGIS migration and its function permissions.</div>}
        <p>Africa first, worldwide directory. Manage coffee shops, submissions and locations from the administration area.</p>
      </>}
    </section>
    <div className="admin-layout">
      <section className="admin-card"><div className="admin-card-title"><h2>Recent members</h2><span>Latest 20 profiles</span></div>
      {members.error ? <div className="auth-message auth-error" role="alert">The profiles table could not be read. Check the migration and database policies.</div> : members.data?.length ? <div className="admin-member-table"><table><thead><tr><th scope="col">Display name</th><th scope="col">Joined</th></tr></thead><tbody>{members.data.map(member=><tr key={member.id}><td>{member.display_name}</td><td>{new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(member.created_at))}</td></tr>)}</tbody></table></div> : <p>No profiles found.</p>}
      </section>
      <section className="admin-card"><Coffee size={25}/><h2>Content management</h2><p>Manage the directory and review community submissions.</p><div className="admin-quick-links"><Link href="/admin/coffee-shops">Manage coffee shops <ArrowUpRight size={16}/></Link><Link href="/admin/coffee-shops/new">Add coffee shop <ArrowUpRight size={16}/></Link><Link href="/admin/submissions">Review submissions <ArrowUpRight size={16}/></Link><Link href="/admin/locations">Manage locations <ArrowUpRight size={16}/></Link><Link href="/coffee-shops">View coffee shop directory <ArrowUpRight size={16}/></Link><Link href="/blog">View the journal <ArrowUpRight size={16}/></Link></div></section>
    </div>
  </section>;
}
