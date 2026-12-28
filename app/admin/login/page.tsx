import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/shell";
import { AdminLoginForm } from "@/components/auth/admin-login-form";
import { getAdminIdentity } from "@/lib/auth/admin-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Administrator sign in",robots:{index:false,follow:false}};
export default async function AdminLogin({searchParams}:{searchParams:Promise<{signedout?:string}>}) {
  const identity=await getAdminIdentity();
  if(identity.status==="authenticated") redirect("/admin");
  const params=await searchParams;
  return <AuthShell title="Administration" description="Sign in with your Kahawa account email and password.">
    {identity.status==="unconfigured" ? <div className="auth-message auth-warning"><strong>Administration sign-in is not configured yet.</strong><p>Ask the site owner to complete the security configuration.</p></div> : <>
      {params.signedout==="1" && <div className="auth-message auth-success" role="status">You have signed out of administration.</div>}
      <AdminLoginForm/>
      <p className="field-help">Only authorised administrators have access. An administration session lasts up to 30 minutes, independently of your community sign-in.</p>
    </>}
    <div className="auth-switch"><Link href="/">Return to Kahawa</Link></div>
  </AuthShell>;
}
