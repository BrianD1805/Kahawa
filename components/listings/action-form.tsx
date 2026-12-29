"use client";
import { useActionState,type ReactNode } from "react";
import type { ListingState } from "@/lib/listing";
export function ActionForm({action,children,label,buttonClass="btn btn-primary",className="listing-form"}:{action:(s:ListingState,f:FormData)=>Promise<ListingState>;children:ReactNode;label:string;buttonClass?:string;className?:string}){
  const [state,dispatch,pending]=useActionState(action,{});
  return <form action={dispatch} className={className}>
    {children}
    {state.error&&<p className="auth-message auth-error" role="alert">{state.error}</p>}
    {state.success&&<p className="auth-message auth-success" role="status">{state.success}</p>}
    <button className={buttonClass} disabled={pending} type="submit">{pending?"Saving…":label}</button>
  </form>;
}
