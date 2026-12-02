import React, { useCallback, useRef, useState } from 'react';
import {
  Clock,
  Crown,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatCountdownMmSs,
  useAccessControl,
  type CreatorTierOverride,
} from '../context/AccessControlContext';
import { PulaarLogo } from './Logo';

/**
 * Invisible 5-rapid-tap detector (within 2.5s) for the top-left PULAAR logo
 * or Creator signature — opens the PIN-protected Creator/Tester modal with zero visible button.
 */
export function useSecretFiveTap(onTrigger: () => void): () => void {
  const tapCountRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  return useCallback(() => {
    tapCountRef.current += 1;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      timerRef.current = null;
      onTrigger();
      return;
    }
    timerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      timerRef.current = null;
    }, 2500);
  }, [onTrigger]);
}

/**
 * Elegant full-screen lock shown strictly when a Free user reaches 20 cumulative minutes today.
 * Vital disability emergency communication cards (CAA / Calm) remain 100% accessible!
 */
export const FreeDiscoveryExpiredScreen: React.FC<{ featureLabel?: string }> = ({
  featureLabel,
}) => {
  const {
    onOpenSubscriptions,
    onOpenEmergencyAccessibility,
  } = useAccessControl();

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
      <section
        role="alert"
        aria-labelledby="pulaar-free-expired-title"
        className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#072E22] via-[#06261C] to-[#041B14] text-[#FAF5EA] border border-[#D4B059]/70 p-6 sm:p-10 text-center space-y-6 shadow-[0_28px_70px_-24px_rgba(4,27,20,0.72)]"
      >
        <div
          aria-hidden="true"
          className="h-[3px] w-full absolute top-0 inset-x-0 bg-gradient-to-r from-transparent via-[#EED285] to-transparent"
        />

        <div className="flex flex-col items-center gap-3">
          <div className="p-2 rounded-2xl border border-[#D4B059]/50 bg-[#041B14]/80">
            <PulaarLogo size={46} />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4B059]/15 border border-[#D4B059]/50 text-xs font-semibold text-[#EED285]">
            <Clock className="w-3.5 h-3.5" />
            <span>Découverte gratuite · 20:00 / 20:00 utilisées aujourd’hui</span>
          </span>
        </div>

        <div className="space-y-2.5 max-w-xl mx-auto">
          <h1
            id="pulaar-free-expired-title"
            className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] leading-tight"
          >
            Vos 20 minutes de découverte gratuite sont terminées — Passez à l’Accès Intégral Illimité
          </h1>
          <p className="text-xs sm:text-sm text-[#FAF5EA]/82 leading-relaxed">
            {featureLabel
              ? `L’accès à « ${featureLabel} » reprendra demain à minuit en découverte gratuite.`
              : 'Vos 20 minutes gratuites se renouvellent automatiquement chaque jour à minuit.'}{' '}
            Activez l’abonnement unique pour profiter de 100 % de Pulaagu sans limite de temps.
          </p>
        </div>

        {/* Single Unified Paid Plan Card — 29,90 € / mois */}
        <div className="max-w-md mx-auto text-left pt-1">
          <div className="rounded-2xl bg-[#0D3B2E] border-2 border-[#EED285] p-5 space-y-2.5 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#EED285]">
                Accès Intégral Illimité · Abonnement unique
              </span>
              <Crown className="w-4 h-4 text-[#EED285]" />
            </div>
            <div className="font-display text-3xl font-bold text-[#EED285] tabular-nums">
              29,90 € <span className="text-xs font-normal text-[#FAF5EA]/85">/ mois</span>
            </div>
            <p className="text-xs text-[#FAF5EA]/90 font-medium">
              Abonnement mensuel sans engagement, résiliable à tout moment
            </p>
            <p className="text-xs text-[#FAF5EA]/88 leading-relaxed">
              100 % illimité : galeries multi-photos HD, recherche encyclopédique universelle, fruits, légumes &amp; objets du monde, tenues traditionnelles des 195 pays, convertisseur de monnaie écrit &amp; vocal, toutes les variantes Pulaar et langues du monde, voix Charon, caméra IA, métiers, calcul mental, caisse 195 pays, quiz infinis et mode hors ligne.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenSubscriptions}
            className="min-h-[48px] px-6 py-3 rounded-2xl bg-gradient-to-r from-[#CFA74F] via-[#F0D589] to-[#C89F45] text-[#052319] text-sm font-bold hover:brightness-105 transition-all inline-flex items-center justify-center gap-2 shadow-md"
          >
            <Crown className="w-4 h-4 shrink-0" />
            <span>Activer l’Accès Intégral · 29,90 € / mois</span>
          </button>

          <button
            type="button"
            onClick={onOpenEmergencyAccessibility}
            className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#0D3B2E] hover:bg-[#134B3B] border border-[#6EE7B7]/45 text-[#FAF5EA] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <HeartHandshake className="w-4 h-4 text-[#6EE7B7] shrink-0" />
            <span>Cartes vitales d’urgence handicap (Gratuit à vie)</span>
          </button>
        </div>
      </section>
    </div>
  );
};

/**
 * Brushed-gold banner for features included in the single Accès Intégral Illimité subscription.
 */
export const PremiumLockedCard: React.FC<{
  title: string;
  description: string;
  compact?: boolean;
}> = ({ title, description, compact = false }) => {
  const { onOpenSubscriptions } = useAccessControl();

  return (
    <div
      className={`rounded-2xl bg-gradient-to-r from-[#06261C] via-[#0A3024] to-[#0D3B2E] text-[#FAF5EA] border border-[#D4B059]/65 shadow-sm ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#D4B059]/15 border border-[#EED285]/55 flex items-center justify-center shrink-0">
          <Lock className="w-5 h-5 text-[#EED285]" />
        </div>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#EED285]">
            <Crown className="w-3.5 h-3.5" />
            <span>Accès Intégral Illimité · 29,90 € / mois</span>
          </div>
          <h4 className="font-display text-base sm:text-lg font-bold text-[#FAF5EA] leading-snug">
            {title}
          </h4>
          <p className="text-xs text-[#FAF5EA]/82 leading-relaxed">{description}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenSubscriptions}
        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold hover:brightness-105 transition-all whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5"
      >
        <Crown className="w-3.5 h-3.5" />
        <span>Activer l’Accès Intégral</span>
      </button>
    </div>
  );
};

/**
 * Compact header status indicator showing either Free countdown or active tier.
 */
export const HeaderTierStatusChip: React.FC = () => {
  const {
    effectiveTier,
    freeRemainingSeconds,
    freeTimeExpired,
    onOpenSubscriptions,
  } = useAccessControl();

  return (
    <button
      type="button"
      onClick={onOpenSubscriptions}
      title="Voir votre formule et vos accès Pulaagu"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border min-h-[34px] whitespace-nowrap transition-colors ${
        effectiveTier === 'premium'
          ? 'bg-[#06261C] text-[#EED285] border-[#D4B059]/60'
          : effectiveTier === 'standard'
          ? 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#0D3B2E] dark:text-[#EED285] border-[#D4B059]/55'
          : freeTimeExpired
          ? 'bg-amber-950 text-[#FDE047] border-[#D4B059]'
          : 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#0D3B2E] dark:text-[#EED285] border-[#E2D3B5] dark:border-[#244237]'
      }`}
    >
      {effectiveTier === 'premium' || effectiveTier === 'standard' ? (
        <>
          <Crown className="w-3.5 h-3.5 text-[#EED285] shrink-0" />
          <span>Intégral ∞</span>
        </>
      ) : (
        <>
          <Clock className="w-3.5 h-3.5 text-[#B8923A] shrink-0" />
          <span className="tabular-nums">
            {freeTimeExpired ? '00:00 · Fin' : `Gratuit ${formatCountdownMmSs(freeRemainingSeconds)}`}
          </span>
        </>
      )}
    </button>
  );
};

/**
 * Discreet PIN-protected Creator / Tester modal allowing Aissata to switch freely
 * between Découverte Gratuite (20 min/j) and Accès Intégral Illimité to verify every access state.
 */
export const CreatorPinModal: React.FC = () => {
  const {
    creatorModalOpen,
    closeCreatorPinModal,
    creatorUnlocked,
    creatorPinConfigured,
    creatorTierOverride,
    setCreatorTierOverride,
    setupCreatorPin,
    verifyCreatorPin,
    lockCreatorSession,
    freeRemainingSeconds,
    simulateFreeExpired,
    resetFreeTimer,
  } = useAccessControl();

  const [pinInput, setPinInput] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!creatorModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = pinInput.trim();
    if (clean.length < 4) {
      setError('Veuillez saisir au moins 4 caractères.');
      return;
    }

    setSubmitting(true);
    try {
      if (!creatorPinConfigured) {
        if (clean !== confirmPin.trim()) {
          setError('Les deux codes PIN ne correspondent pas.');
          return;
        }
        const res = await setupCreatorPin(clean);
        if (!res.ok) {
          setError(res.error || 'Erreur lors de la configuration.');
        } else {
          setPinInput('');
          setConfirmPin('');
        }
      } else {
        const res = await verifyCreatorPin(clean);
        if (!res.ok) {
          setError(res.error || 'Code PIN incorrect.');
        } else {
          setPinInput('');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Accès Créatrice / Code Testeur"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeCreatorPinModal}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/65 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4B059]/30">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#EED285]" />
            <h2 className="font-display text-lg font-bold text-[#FAF5EA]">
              Accès Créatrice / Code Testeur
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCreatorPinModal}
            aria-label="Fermer"
            className="p-1.5 rounded-lg bg-[#0D3B2E] text-[#EED285] hover:brightness-110"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {!creatorUnlocked ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-[#FAF5EA]/85 leading-relaxed">
                {creatorPinConfigured
                  ? 'Saisissez votre code PIN Créatrice pour basculer librement entre Découverte Gratuite (20 min/j) et Accès Intégral Illimité.'
                  : 'Première activation : choisissez votre code PIN personnel (4 à 16 chiffres ou lettres). Il sera chiffré côté serveur pour protéger votre accès Créatrice.'}
              </p>

              <div className="space-y-2">
                <label htmlFor="pulaar-creator-pin" className="block text-xs font-semibold text-[#EED285]">
                  {creatorPinConfigured ? 'Code PIN Créatrice' : 'Nouveau code PIN personnel'}
                </label>
                <input
                  id="pulaar-creator-pin"
                  type="password"
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#041B14] border border-[#D4B059]/45 text-sm text-[#FAF5EA] tracking-widest focus:outline-none focus:ring-2 focus:ring-[#EED285]"
                />
              </div>

              {!creatorPinConfigured && (
                <div className="space-y-2">
                  <label htmlFor="pulaar-creator-pin-confirm" className="block text-xs font-semibold text-[#EED285]">
                    Confirmer votre code PIN
                  </label>
                  <input
                    id="pulaar-creator-pin-confirm"
                    type="password"
                    autoComplete="off"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    placeholder="••••••"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#041B14] border border-[#D4B059]/45 text-sm text-[#FAF5EA] tracking-widest focus:outline-none focus:ring-2 focus:ring-[#EED285]"
                  />
                </div>
              )}

              {error && (
                <p className="text-xs text-red-300 bg-red-950/60 border border-red-800 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                <span>
                  {creatorPinConfigured ? 'Déverrouiller le sélecteur de formules' : 'Enregistrer mon PIN & déverrouiller'}
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#0D3B2E] border border-[#D4B059]/45 px-3.5 py-2.5 text-xs text-[#EED285] flex items-center justify-between">
                <span className="font-semibold">Session Créatrice déverrouillée</span>
                <button
                  type="button"
                  onClick={lockCreatorSession}
                  className="underline text-[#FAF5EA] hover:text-[#EED285]"
                >
                  Verrouiller
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#EED285]">
                  Basculer instantanément la formule active :
                </div>
                <div className="rounded-xl bg-[#041B14]/70 border border-[#6EE7B7]/35 px-3 py-2 text-[11px] text-[#6EE7B7]">
                  Mode Test Fermé Google Play / App Store actif : Accès Intégral Illimité débloqué sans écran de blocage pendant les tests.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'free' as CreatorTierOverride, label: 'Découverte (20 min/j)' },
                      { id: 'premium' as CreatorTierOverride, label: 'Intégral Illimité (29,90 €)' },
                      { id: 'live' as CreatorTierOverride, label: 'Mode testeurs actif' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCreatorTierOverride(opt.id)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all min-h-[40px] ${
                        creatorTierOverride === opt.id
                          ? 'bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] border-[#EED285]'
                          : 'bg-[#041B14] text-[#FAF5EA]/85 border-[#D4B059]/30 hover:border-[#D4B059]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant QA Controls for Free 20-min Timer */}
              <div className="rounded-xl bg-[#041B14]/85 border border-[#D4B059]/25 p-3.5 space-y-2.5">
                <div className="text-[11px] font-semibold text-[#EED285]">
                  Outils de test rapide (Découverte 20 min / jour) :
                </div>
                <div className="text-[11px] text-[#FAF5EA]/75 flex items-center justify-between">
                  <span>Minuteur Gratuit restant :</span>
                  <strong className="tabular-nums text-[#FAF5EA]">
                    {formatCountdownMmSs(freeRemainingSeconds)}
                  </strong>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      simulateFreeExpired();
                      closeCreatorPinModal();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-900/70 hover:bg-amber-800 border border-[#D4B059]/45 text-[11px] font-semibold text-[#FDE047]"
                  >
                    Tester 20 min écoulées
                  </button>
                  <button
                    type="button"
                    onClick={resetFreeTimer}
                    className="px-3 py-1.5 rounded-lg bg-[#0D3B2E] border border-[#D4B059]/35 text-[11px] font-semibold text-[#FAF5EA] inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Réinitialiser 20 min</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
