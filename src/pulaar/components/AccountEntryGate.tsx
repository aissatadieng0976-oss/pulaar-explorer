import { useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useAccount } from '../context/AccountContext';
import { ageAt } from '../lib/accountRules';
import { FounderHonourSection } from './FounderHonourSection';
import { PapaMalickDiengMuseum } from './PapaMalickDiengMuseum';
import { AlassaneKonteCard } from './AlassaneKonteCard';
import { OpenLetterEEHWorkspace } from './OpenLetterEEHWorkspace';
import { AccountPanel } from './AccountPanel';
import { InstallGuide } from './InstallGuide';
export function AccountEntryGate({children}:{children:ReactNode}){
 const {user,access,loading,error}=useAccount();const [view,setView]=useState('intro');
 if(loading)return <main className="account-entry min-h-dvh grid place-items-center"><p>Vérification de votre compte…</p></main>;
 if(access?.banned)return <main className="account-entry min-h-dvh grid place-items-center p-6"><p role="alert" className="max-w-xl font-display text-2xl text-center">Accès définitivement banni — Violation grave des règles de dignité et de respect de l'application Pulaagu.</p></main>;
 const profile=access?.profile;const childWaiting=profile&&ageAt(profile.birth_date)<18&&!profile.parent_user_id;
 if(user&&profile&&!childWaiting&&!error)return children;
 return <main className="account-entry min-h-dvh pb-10">
  <header className="mx-auto max-w-5xl p-5 grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center"><Link to="/" className="flex items-center gap-3 min-w-0"><img src="/icon-192.png" width="48" height="48" alt="Baobab Pulaagu"/><span className="font-display text-2xl founder-gold">Pulaagu</span></Link><Button asChild className="sadel-action"><Link to="/auth">{user?'Mon compte':'Connexion'}</Link></Button></header>
  <section className="mx-auto max-w-3xl px-5 py-8 text-center space-y-5">
   <h1 className="font-display text-5xl founder-gold">Pulaagu</h1><p className="font-display text-2xl">Une langue, une identité, un héritage.</p><p className="founder-signature text-xl">Aissata Yaya Haajii Konte</p>
   <p>{childWaiting?'Un parent adulte doit confirmer votre compte et créer son PIN parental.':error||'À partir de 12 ans — votre compte protège votre accès personnel.'}</p>
   <Button asChild className="sadel-action min-h-12"><Link to="/auth">{user?'Compléter mon compte':'Connexion / Créer un compte'}</Link></Button>
   {user&&<AccountPanel />}
  </section>
  <nav aria-label="Hommages accessibles sans compte" className="mx-auto max-w-4xl px-5 flex flex-wrap justify-center gap-2">{[['intro','Introduction'],['founder','La Fondatrice & sa famille'],['papa','Papa Malick Dieng'],['alassane','Alassane Konte'],['eeh','Lettre EEH']].map(([key,label])=><Button key={key} variant="outline" className="sadel-control h-auto whitespace-normal min-h-11" aria-pressed={view===key} onClick={()=>setView(key??'intro')}>{label}</Button>)}</nav>
  <div className="mt-8" data-no-translate="true">
   {(view==='intro'||view==='founder')&&<FounderHonourSection uiLanguage="fr" expanded={view==='founder'}/>}
   {view==='papa'&&<PapaMalickDiengMuseum uiLanguage="fr"/>}{view==='alassane'&&<AlassaneKonteCard uiLanguage="fr"/>}{view==='eeh'&&<OpenLetterEEHWorkspace uiLanguage="fr" activeVariantId="fuuta_tooro"/>}
  </div>
  <InstallGuide />
 </main>;
}
