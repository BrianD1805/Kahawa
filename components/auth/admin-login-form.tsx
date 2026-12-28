"use client";
import Link from "next/link";
import {useActionState} from "react";
import {ShieldCheck} from "lucide-react";
import {adminSignIn} from "@/lib/auth/admin-actions";
import type {ActionState} from "@/lib/auth/validation";
export function AdminLoginForm() {
  const [state,action,pending]=useActionState<ActionState,FormData>(adminSignIn,{});
  return <form action={action} className="auth-form">
    {state.error && <div className="auth-message auth-error" role="alert">{state.error}</div>}
    <div className="form-field"><label htmlFor="admin-email">Email address</label><input type="email" name="email" id="admin-email" autoComplete="username" maxLength={254} required placeholder="Your Kahawa email"/></div>
    <div className="form-field"><label htmlFor="admin-password">Password</label><input type="password" name="password" id="admin-password" autoComplete="current-password" maxLength={128} required/></div>
    <Link href="/forgot-password" className="form-link">Forgot your password?</Link>
    <button type="submit" className="btn btn-primary auth-submit" disabled={pending}>{pending?"Verifying…":"Sign in to administration"} {!pending&&<ShieldCheck size={17}/>}</button>
  </form>;
}
