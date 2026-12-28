import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
import { AuthForm } from "@/components/auth/forms";
import { getIdentity } from "@/lib/auth/server";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Create account",robots:{index:false,follow:false}};
export default async function Register() {
  const identity = await getIdentity();
  if(identity.status === "authenticated") redirect("/account");
  return <AuthShell title="Join Kahawa" description="Become part of our coffee-loving community.">
    {identity.status === "unconfigured" ? <Unconfigured/> : <>
      <AuthForm mode="register"/>
      <p className="field-help">Your email is used for account access and verification. Your display name will identify you within the community.</p>
      <div className="auth-switch">Already a member? <Link href="/login">Sign in</Link><div><Link href="/resend-confirmation">Resend confirmation email</Link></div></div>
    </>}
  </AuthShell>;
}
