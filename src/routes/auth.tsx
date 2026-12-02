import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { completeProfile } from '@/lib/account-access.functions';
import { ageAt } from '@/pulaar/lib/accountRules';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';

export const Route = createFileRoute('/auth')({
  head:()=>({meta:[{title:'Mon compte — Pulaagu'},{name:'description',content:'Connexion et inscription Pulaagu pour retrouver votre essai et votre abonnement.'},{property:'og:title',content:'Mon compte — Pulaagu'},{property:'og:description',content:'Retrouvez votre accès personnel à Pulaagu.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component:Auth,
});
function Auth(){
  const navigate=useNavigate();
  const saveProfile=useServerFn(completeProfile);
  const [signedIn,setSignedIn]=useState(false);
  const [firstName,setFirstName]=useState('');const [lastName,setLastName]=useState('');const [birthDate,setBirthDate]=useState('');const [parentEmail,setParentEmail]=useState('');
  useEffect(()=>{void supabase.auth.getUser().then(async({data})=>{if(!data.user)return;const {data:profile}=await supabase.from('profiles').select('id').eq('id',data.user.id).maybeSingle();if(profile){await navigate({to:'/'});return;}setSignedIn(true);setMode('signup');});},[]);
  const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login');
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
  const submit=async(e:FormEvent)=>{
    e.preventDefault();setBusy(true);setMessage('');
    try{
      if(signedIn || mode==='signup'){
        const years=ageAt(birthDate);if(years<12||years>120)throw new Error('Age');
        if(years<18&&!parentEmail)throw new Error('Parent');
      }
      if(signedIn){
        await saveProfile({data:{firstName,lastName,birthDate,...(ageAt(birthDate)<18?{parentEmail}:{})}});await navigate({to:'/'});
      }else if(mode==='forgot'){
        const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/reset-password'});if(error)throw error;
        setMessage('Si ce compte existe, un lien de récupération vous sera envoyé.');
      }else if(mode==='signup'){
        const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin,data:{first_name:firstName.trim(),last_name:lastName.trim(),birth_date:birthDate,...(ageAt(birthDate)<18?{parent_email:parentEmail.trim()}: {})}}});if(error)throw error;
        if(data.session)await navigate({to:'/'});else setMessage('Consultez votre messagerie pour confirmer votre compte.');
      }else{
        const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;await navigate({to:'/'});
      }
    }catch{setMessage('Connexion impossible : vérifiez vos informations et la confirmation de votre adresse.');}
    finally{setBusy(false);}
  };
  const oauth=async(provider:'google'|'lovable')=>{
    setBusy(true);setMessage('');const result=await lovable.auth.signInWithOAuth(provider,{redirect_uri:window.location.origin});
    if(result.error){setMessage('Connexion indisponible. Réessayez.');setBusy(false);}else if(!result.redirected)await navigate({to:'/'});
  };
  return <main className="account-entry min-h-dvh px-5 py-10 flex items-center justify-center"><section className="w-full max-w-md space-y-6">
    <Link to="/" className="text-sm text-muted-foreground">← Accueil Pulaagu</Link>
    <img src="/icon-192.png" width="80" height="80" alt="Pulaagu" className="mx-auto" />
    <h1 className="font-display founder-gold text-3xl text-center">{mode==='signup'?'Créer mon compte':mode==='forgot'?'Récupérer mon accès':'Mon compte Pulaagu'}</h1>
    <form onSubmit={e=>void submit(e)} className="space-y-4">
      {(mode==='signup'||signedIn)&&<>
        <label className="block space-y-2"><span>Prénom</span><Input required maxLength={80} autoComplete="given-name" value={firstName} onChange={e=>setFirstName(e.target.value)}/></label>
        <label className="block space-y-2"><span>Nom</span><Input required maxLength={80} autoComplete="family-name" value={lastName} onChange={e=>setLastName(e.target.value)}/></label>
        <label className="block space-y-2"><span>Date de naissance (12 ans minimum)</span><Input required type="date" autoComplete="bday" value={birthDate} onChange={e=>setBirthDate(e.target.value)}/></label>
        {birthDate&&ageAt(birthDate)<12&&<p role="alert">L’accès est réservé aux personnes de 12 ans et plus.</p>}
        {ageAt(birthDate)>=12&&ageAt(birthDate)<18&&<label className="block space-y-2"><span>E-mail du parent</span><Input required type="email" maxLength={255} value={parentEmail} onChange={e=>setParentEmail(e.target.value)}/><span className="text-sm">Un parent adulte devra confirmer ce compte et créer son PIN à 4 chiffres.</span></label>}
      </>}
      {!signedIn&&<>
      <label className="block space-y-2"><span>Adresse e-mail</span><Input className="min-h-11" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
      {mode!=='forgot'&&<label className="block space-y-2"><span>Mot de passe</span><Input className="min-h-11" type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>}
      </>}
      <Button disabled={busy} className="sadel-action w-full min-h-11">{busy?'Veuillez patienter…':signedIn?'Enregistrer mon profil':mode==='signup'?'Créer mon compte':mode==='forgot'?'Envoyer le lien':'Se connecter'}</Button>
    </form>
    <p role="status" className="text-sm leading-relaxed">{message}</p>
    {!signedIn&&mode!=='forgot'&&<div className="space-y-3">
      <Button variant="outline" className="google-auth-button w-full min-h-11" disabled={busy} onClick={()=>void oauth('google')}><svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continuer avec Google</Button>
      <Button variant="outline" className="w-full min-h-11" disabled={busy} onClick={()=>void oauth('lovable')}><LovableMark />Continuer avec Lovable</Button>
    </div>}
    {!signedIn&&<div className="flex flex-wrap gap-2 justify-center"><Button variant="ghost" onClick={()=>{setMode(mode==='signup'?'login':'signup');setMessage('');}}>{mode==='signup'?'J’ai déjà un compte':'Créer un compte'}</Button><Button variant="ghost" onClick={()=>{setMode('forgot');setMessage('');}}>Mot de passe oublié</Button></div>}
    {signedIn&&<Button asChild variant="outline" className="sadel-control"><Link to="/parental">Espace parental</Link></Button>}
  </section></main>;
}