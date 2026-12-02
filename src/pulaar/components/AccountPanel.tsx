import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { LogOut, RefreshCw, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from '../context/AccountContext';

export function AccountPanel() {
  const {user,access,error,refresh}=useAccount();
  const [busy,setBusy]=useState(false);
  return <section className="space-y-3 border-b border-border pb-5">
    <h2 className="font-display text-2xl text-foreground">Mon compte Pulaagu</h2>
    {user ? <>
      <p className="break-words text-sm text-muted-foreground" data-no-translate="true">{user.email}</p>
      <p className="text-sm">{access?.active?'Abonnement mensuel actif — accès illimité': 'Abonnement mensuel : 29,90 € / mois'}</p>
      {access?.trialEndsAt && <p className="text-sm text-muted-foreground">{Date.parse(access.trialEndsAt)>Date.now()?'Essai découverte en cours':'Essai découverte terminé'}</p>}
      <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy} onClick={async()=>{setBusy(true);await refresh();setBusy(false);}}><RefreshCw />Actualiser mon accès</Button><Button variant="outline" onClick={()=>void supabase.auth.signOut()}><LogOut />Se déconnecter</Button></div>
    </> : <Button asChild variant="outline"><Link to="/auth"><UserRound />Se connecter ou créer un compte</Link></Button>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}