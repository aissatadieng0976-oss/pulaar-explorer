import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { paidAccessActive } from '@/pulaar/lib/accountRules';

export const getAccountAccess = createServerFn({ method: 'POST' })
 .middleware([requireSupabaseAuth])
 .handler(async ({ context }) => {
  const {data:profile,error:profileError}=await context.supabase.from('profiles').select('first_name,last_name,birth_date,parent_email,parent_user_id').eq('id',context.userId).maybeSingle();
  const {data:ban,error:banError}=await context.supabase.from('account_bans').select('banned_at').eq('user_id',context.userId).maybeSingle();
  if(profileError||banError)throw new Error('Impossible de vérifier le compte.');
  if(!profile || ban)return {profile,banned:Boolean(ban),trialEndsAt:null,paidUntil:null,active:false};
  const {data:rows,error}=await context.supabase.rpc('ensure_account_access');
  const row=rows?.[0];if(error||!row)throw new Error('Accès introuvable.');
  return {profile,banned:false,trialEndsAt:row.trial_ends_at,paidUntil:row.paid_until,active:paidAccessActive(row.subscription_status,row.paid_until)};
 });
export const completeProfile = createServerFn({method:'POST'})
 .middleware([requireSupabaseAuth])
 .inputValidator(z.object({firstName:z.string().trim().min(1).max(80),lastName:z.string().trim().min(1).max(80),birthDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),parentEmail:z.string().email().optional()}))
 .handler(async({data,context})=>{
  const {error}=await context.supabase.rpc('register_pulaar_profile',{given_name:data.firstName,family_name:data.lastName,dob:data.birthDate,...(data.parentEmail?{guardian_email:data.parentEmail}:{})});
  if(error)throw new Error('Vérifiez votre âge et les informations du parent.');return {ok:true};
 });
