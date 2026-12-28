import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
import { AuthForm } from "@/components/auth/forms";
import { getIdentity } from "@/lib/auth/server";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Sign in",robots:{index:false,follow:false}};
export default async function Login({searchParams}:{searchParams:Promise<{link?:string;signedout?:string}>}) {
  const params = await searchParams;
  const identity = await getIdentity();
  if(identity.status === "authenticated") redirect("/account");
  return <AuthShell title="Welcome back" description="Sign in to your Kahawa account.">
    {identity.status === "unconfigured" ? <Unconfigured/> : <>
      {params.link === "invalid" && <div className="auth-message auth-error" role="alert">This confirmation or recovery link is invalid or has expired. Please request a new confirmation or reset link.</div>}
      {params.signedout === "1" && <div className="auth-message auth-success" role="status">You have been signed out.</div>}
      <AuthForm mode="login"/>
      <div className="auth-switch">New to Kahawa? <Link href="/register">Create an account</Link><div><Link href="/resend-confirmation">Resend confirmation email</Link></div></div>
    </>}
  </AuthShell>;
}
