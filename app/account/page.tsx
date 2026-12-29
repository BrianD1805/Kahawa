import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, LogOut, Shield, UserRound } from "lucide-react";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
import { AuthForm } from "@/components/auth/forms";
import { getIdentity,checkAdmin } from "@/lib/auth/server";
import { signOut } from "@/lib/auth/actions";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"My account",robots:{index:false,follow:false}};
export default async function Account({searchParams}:{searchParams:Promise<{password?:string;signout?:string}>}) {
  const identity = await getIdentity();
  if(identity.status === "anonymous") redirect("/login");
  if(identity.status === "unconfigured") return <AuthShell title="My account" description="Your home within the Kahawa community."><Unconfigured/></AuthShell>;
  const params = await searchParams;
  const [profile, role] = await Promise.all([
    identity.supabase.from("profiles").select("display_name,created_at").eq("id",identity.user.id).maybeSingle(),
    checkAdmin(identity.supabase)
  ]);
  const name = profile.data?.display_name;
  return <section className="account-section wrap">
    <div className="account-heading">
      <div><h1>{name ? <>Hello, {name}<span className="accent">.</span></> : <>My account<span className="accent">.</span></>}</h1><p>Manage your Kahawa account.</p></div>
      <form action={signOut}><button className="btn btn-outline" type="submit"><LogOut size={17}/> Sign out</button></form>
    </div>
    {params.password === "updated" && <div className="auth-message auth-success" role="status">Your password has been updated.</div>}
    {params.signout === "failed" && <div className="auth-message auth-error" role="alert">We couldn't sign you out. Please try again.</div>}
    <div className="account-grid">
      <section className="account-card"><UserRound size={24}/><h2>Your profile</h2><p className="muted">Email address</p><p className="account-email">{identity.user.email ?? "Not available"}</p>
      {profile.error || !profile.data ? <div className="auth-message auth-warning">Your profile is not available yet. Please contact the site administrator.</div> : <AuthForm mode="profile" initialName={name}/>}
      <Link href="/update-password" className="text-link">Change password <ArrowUpRight size={16}/></Link>
      </section>
      <section className="account-card"><Shield size={24}/><h2>Account access</h2>
        {role.unavailable ? <div className="auth-message auth-warning">Your access level could not be verified. Administration is unavailable.</div> :
          <><p className="access-level">{role.allowed ? "Administrator" : "Community member"}</p><p>{role.allowed ? "You have access to the administration area." : "You can manage your own profile and submit coffee shops for review."}</p></>}
        <div className="listing-buttons"><Link className="btn btn-outline" href="/account/submissions">My submissions</Link><Link className="btn btn-outline" href="/submit">Add coffee shop</Link></div>
        {role.allowed && <Link className="btn btn-primary" href="/admin/login">Open administration <ArrowUpRight size={18}/></Link>}
      </section>
    </div>
  </section>;
}
