import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, Unconfigured } from "@/components/auth/shell";
import { AuthForm } from "@/components/auth/forms";
import { getSupabaseConfig } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Resend email confirmation",robots:{index:false,follow:false}};
export default function ResendConfirmation() {
  return <AuthShell title="Confirm your email" description="Need another verification link? Enter the email address you used to register.">
    {!getSupabaseConfig() ? <Unconfigured/> : <><AuthForm mode="resend"/><div className="auth-switch"><Link href="/login">Return to sign in</Link></div></>}
  </AuthShell>;
}
