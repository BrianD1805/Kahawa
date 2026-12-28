import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
import { AuthForm } from "@/components/auth/forms";
import { getSupabaseConfig } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Reset password",robots:{index:false,follow:false}};
export default function ForgotPassword() {
  return <AuthShell title="Reset your password" description="We'll email you a secure link to choose a new password.">
    {!getSupabaseConfig() ? <Unconfigured/> : <><AuthForm mode="forgot"/><div className="auth-switch"><Link href="/login">Return to sign in</Link></div></>}
  </AuthShell>;
}
