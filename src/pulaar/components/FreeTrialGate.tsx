import React, { useEffect, useState } from 'react';
import { Crown, Clock } from 'lucide-react';
import {
  formatTrialClock,
  isTabLocked,
} from '../lib/freeTrial';
import { useAccount } from '../context/AccountContext';

export function useFreeTrial() {
  const account = useAccount();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id=window.setInterval(()=>setNow(Date.now()),1000); return ()=>window.clearInterval(id); }, []);
  const end=account.access?.trialEndsAt;
  return end ? Math.max(0,Math.floor((Date.parse(end)-now)/1000)) : 0;
}

export function FreeTrialBadge({ remaining, onSubscribe }: { remaining: number; onSubscribe: () => void }) {
  return (
    <button
      type="button"
      onClick={onSubscribe}
      aria-live="off"
      className="fixed top-[62px] left-1/2 -translate-x-1/2 z-[60] inline-flex items-center gap-1.5 rounded-full border border-[#D4B059]/60 bg-[#06261C]/90 px-3 py-1 text-[11px] font-semibold text-[#EED285] shadow-md backdrop-blur-sm whitespace-nowrap"
    >
      <Clock className="w-3.5 h-3.5 shrink-0" />
      {remaining > 0 ? `Essai gratuit : ${formatTrialClock(remaining)}` : 'Essai terminé · S’abonner'}
    </button>
  );
}

export function FreeTrialLock({ onSubscribe, onHome }: { onSubscribe: () => void; onHome: () => void }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-5">
      <article className="max-w-md w-full rounded-[24px] p-7 text-center bg-gradient-to-b from-[#072E22] via-[#06261C] to-[#041B14] text-[#FAF5EA] border border-[#EED285] ring-2 ring-[#D4B059]/40 shadow-[0_24px_50px_-20px_rgba(4,27,20,0.65)]">
        <Crown className="w-10 h-10 mx-auto text-[#EED285]" />
        <h2 className="mt-3 font-serif text-2xl text-[#EED285]">Vos 15 minutes de découverte sont terminées</h2>
        <p className="mt-3 text-sm text-[#FAF5EA]/85">
          Continuez en illimité : moteur de recherche écrit, variantes Pulaar, traduction toutes langues et écoute vocale.
        </p>
        <p className="mt-5 text-3xl font-bold bg-gradient-to-r from-[#EED285] to-[#C89B3E] bg-clip-text text-transparent">
          29,90 € / mois
        </p>
        <p className="text-xs text-[#FAF5EA]/70">Abonnement mensuel sans engagement, résiliable à tout moment.</p>
        <button
          type="button"
          onClick={onSubscribe}
          className="mt-6 w-full min-h-11 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] font-semibold"
        >
          S’abonner
        </button>
        <button type="button" onClick={onHome} className="mt-3 w-full min-h-11 text-sm text-[#EED285] underline">
          Revenir à l’accueil, aux hommages et à la lettre EEH (gratuits)
        </button>
      </article>
    </div>
  );
}

export { isTabLocked };
