import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/data';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password'),component:Reset});
function Reset(){const [recovery,setRecovery]=useState(false);const [checked,setChecked]=useState(false);const [busy,setBusy]=useState(false);const navigate=useNavigate();useEffect(()=>{const hash=new URLSearchParams(window.location.hash.slice(1));const isRecovery=hash.get('type')==='recovery';supabase.auth.getSession().then(({data:{session}})=>{setRecovery(isRecovery&&!!session);setChecked(true);});},[]);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=new FormData(e.currentTarget);const password=String(form.get('password'));if(password!==String(form.get('confirm'))){toast.error('The passwords do not match.');return;}setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error){toast.error(error.message);return;}toast.success('Your password has been updated.');await navigate({to:'/dashboard'});}
 return <main className="auth-main"><section className="auth-form"><span className="stat-icon purple"><ShieldCheck/></span><h2>Set a new password</h2><p>Choose a strong password for your staff account.</p>{!checked?<p>Checking your reset link…</p>:recovery?<form onSubmit={submit}><label>New password<input name="password" type="password" required minLength={8} autoComplete="new-password"/></label><label>Confirm new password<input name="confirm" type="password" required minLength={8} autoComplete="new-password"/></label><button className="btn primary" disabled={busy}>{busy?'Updating…':'Update password'}</button></form>:<><div className="setup-strip">This reset link is missing or expired. Request a new link from the sign-in page.</div><Link to="/auth" className="btn primary">Back to sign in</Link></>}</section></main>;
}
