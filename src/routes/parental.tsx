import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { linkChild, changeChildTime } from '@/lib/parental.functions';
import { ParentalSettingsCard } from '@/pulaar/components/ParentalSettingsCard';
export const Route=createFileRoute('/parental')({head:()=>({meta:[{title:'Espace parental — Pulaagu'},{name:'description',content:'Autorisation parentale et temps d’écran des comptes mineurs Pulaagu.'},{property:'og:title',content:'Espace parental — Pulaagu'},{property:'og:description',content:'Protégez le compte Pulaagu de votre enfant.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Parental});
function Parental(){
 const navigate=useNavigate();const claim=useServerFn(linkChild);const change=useServerFn(changeChildTime);
 const [children,setChildren]=useState<{id:string;first_name:string;last_name:string}[]>([]);const [email,setEmail]=useState('');const [pin,setPin]=useState('');const [minutes,setMinutes]=useState(60);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 const load=async()=>{const {data}=await supabase.auth.getUser();if(!data.user)return;const {data:rows}=await supabase.from('profiles').select('id,first_name,last_name').eq('parent_user_id',data.user.id);setChildren(rows??[]);};
 useEffect(()=>{void load();},[]);
 return <main className="account-entry min-h-dvh p-6"><section className="max-w-xl mx-auto space-y-6"><Link to="/">← Pulaagu</Link><h1 className="font-display founder-gold text-3xl">Espace parental</h1><p>Connectez-vous avec l’adresse du parent indiquée sur le compte de votre enfant.</p><ParentalSettingsCard /><Button asChild variant="outline" className="sadel-control"><Link to="/auth">Mon compte</Link></Button>
 <form className="space-y-4" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await claim({data:{email,pin}});setPin('');setMessage('Compte enfant confirmé.');await load();}catch{setMessage('Vérifiez votre compte adulte et l’adresse du parent indiquée par votre enfant.');}finally{setBusy(false);}}}>
 <label className="block space-y-2">E-mail de l’enfant<Input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="block space-y-2">PIN parental à 4 chiffres<Input type="password" inputMode="numeric" pattern="[0-9]{4}" minLength={4} maxLength={4} required autoComplete="off" value={pin} onChange={e=>setPin(e.target.value)}/></label><Button disabled={busy} className="sadel-action">Confirmer le compte enfant</Button></form>
 <label className="block space-y-2">Temps d’écran quotidien (minutes)<Input type="number" min={1} max={1440} value={minutes} onChange={e=>setMinutes(Number(e.target.value))}/></label>
 {children.map(child=><article key={child.id} className="border-b founder-rule pb-4 space-y-3"><h2>{child.first_name} {child.last_name}</h2><Button disabled={busy} className="sadel-control" variant="outline" onClick={async()=>{setBusy(true);try{await change({data:{childId:child.id,pin,minutes}});setPin('');setMessage('Temps d’écran enregistré.');}catch{setMessage('Saisissez votre PIN parental pour ce réglage.');}finally{setBusy(false);}}}>Enregistrer le temps d’écran</Button></article>)}
 <p role="status">{message}</p><Button className="sadel-control" variant="outline" onClick={async()=>{await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}}>Se déconnecter</Button></section></main>;
}
