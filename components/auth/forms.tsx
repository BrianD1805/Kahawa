"use client";
import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { signIn,signUp,requestPasswordReset,resendConfirmation,updatePassword,saveProfile } from "@/lib/auth/actions";
import type { ActionState } from "@/lib/auth/validation";

type FormMode = "login" | "register" | "forgot" | "resend" | "password" | "profile";
const actions = {login:signIn,register:signUp,forgot:requestPasswordReset,resend:resendConfirmation,password:updatePassword,profile:saveProfile};
const labels = {login:"Sign in",register:"Create account",forgot:"Send reset link",resend:"Resend confirmation",password:"Save new password",profile:"Save profile"};
export function AuthForm({mode,initialName=""}:{mode:FormMode;initialName?:string}) {
  const [state, action, pending] = useActionState<ActionState,FormData>(actions[mode],{});
  const newPassword = mode === "register" || mode === "password";
  return <form action={action} className="auth-form">
    {state.error && <div className="auth-message auth-error" role="alert">{state.error}</div>}
    {state.success && <div className="auth-message auth-success" role="status">{state.success}</div>}
    {(mode === "register" || mode === "profile") &&
      <div className="form-field">
        <label htmlFor="display-name">Display name</label>
        <input id="display-name" name="display_name" autoComplete="nickname" defaultValue={initialName} minLength={2} maxLength={80} required placeholder="Your name"/>
      </div>}
    {(mode === "login" || mode === "register" || mode === "forgot" || mode === "resend") &&
      <div className="form-field">
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com"/>
      </div>}
    {(mode === "login" || newPassword) &&
      <div className="form-field">
        <label htmlFor="password">{mode === "password" ? "New password" : "Password"}</label>
        <input id="password" name="password" type="password" autoComplete={newPassword ? "new-password" : "current-password"} minLength={newPassword ? 10 : undefined} maxLength={128} required aria-describedby={newPassword ? "password-help" : undefined}/>
        {newPassword && <span id="password-help" className="field-help">Use at least 10 characters. A longer, unique password is best.</span>}
      </div>}
    {newPassword && <div className="form-field">
      <label htmlFor="confirm-password">Confirm password</label>
      <input id="confirm-password" name="confirm_password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/>
    </div>}
    {mode === "login" && <Link href="/forgot-password" className="form-link">Forgot your password?</Link>}
    <button className="btn btn-primary auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : labels[mode]} {!pending && <ArrowRight size={17}/>}</button>
  </form>;
}
