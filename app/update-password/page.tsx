import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
import { AuthForm } from "@/components/auth/forms";
import { getIdentity } from "@/lib/auth/server";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Choose a new password",robots:{index:false,follow:false}};
export default async function UpdatePassword() {
  const identity = await getIdentity();
  return <AuthShell title="Choose a new password" description="Keep your Kahawa account secure with a strong, unique password.">
    {identity.status === "unconfigured" ? <Unconfigured/> : identity.status === "anonymous" ? <div className="auth-message auth-warning">Your session has expired. <Link href="/forgot-password" className="form-link">Request a new reset link</Link> or <Link href="/login" className="form-link">sign in</Link>.</div> : <AuthForm mode="password"/>}
  </AuthShell>;
}
