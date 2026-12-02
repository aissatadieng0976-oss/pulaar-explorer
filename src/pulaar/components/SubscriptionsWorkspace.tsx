import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  HeartHandshake,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { PulaarLogo } from './Logo';
import { AccountPanel } from './AccountPanel';
import { UI_STRINGS } from '../data/i18n';
import {
  ALL_GOOGLE_PLAY_SKUS,
  formatEurPrice,
  FREE_DISCOVERY_PLAN,
  getGooglePlaySkuForPlan,
  INTEGRAL_SUBSCRIPTION_PLAN,
  TWO_TIER_PLANS,
} from '../data/subscriptions';
import {
  detectBillingPlatform,
  getCountryPaymentProfile,
  GOOGLE_PLAY_MANAGE_SUBSCRIPTION_URL,
  inferBrowserCountryCode,
  isAfricanCountryProfile,
  PAYMENT_METHODS,
} from '../data/internationalPayments';
import type {
  BillingCheckoutResponse,
  BillingConfigStatus,
  BillingCycle,
  BillingPlatform,
  PaymentMethodId,
  SubscriptionPlan,
  UILanguage,
  VerifiedSubscriptionView,
} from '../types/pulaar';

interface DigitalGoodsItemDetails {
  itemId: string;
  title?: string;
  price?: {
    currency: string;
    value: string;
  };
}

interface DigitalGoodsPurchaseDetails {
  itemId: string;
  purchaseToken: string;
}

interface DigitalGoodsService {
  getDetails?: (skus: string[]) => Promise<DigitalGoodsItemDetails[]>;
  listPurchases?: () => Promise<DigitalGoodsPurchaseDetails[]>;
}

interface DigitalGoodsWindow {
  getDigitalGoodsService?: (provider: string) => Promise<DigitalGoodsService | undefined>;
}

interface SubscriptionsWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken: string | null;
  verifiedSubscription: VerifiedSubscriptionView | null;
  checkoutFeedback: string;
  verifyingCheckout: boolean;
  onSubscriptionUpdated: (sub: VerifiedSubscriptionView, billingToken?: string) => void;
  onClearCheckoutFeedback: () => void;
}

export const SubscriptionsWorkspace: React.FC<SubscriptionsWorkspaceProps> = ({
  uiLanguage,
  billingToken,
  verifiedSubscription,
  checkoutFeedback,
  verifyingCheckout,
  onSubscriptionUpdated,
  onClearCheckoutFeedback,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const isFf = uiLanguage === 'ff';

  const platform: BillingPlatform = useMemo(() => detectBillingPlatform(), []);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [countryCode, setCountryCode] = useState<string>(() => inferBrowserCountryCode());
  const [billingConfig, setBillingConfig] = useState<BillingConfigStatus | null>(null);
  const [selectedMethodId, setSelectedMethodId] = useState<PaymentMethodId>('visa_mastercard');
  const [accountEmail, setAccountEmail] = useState('');
  const [preparing, setPreparing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [restoreFeedback, setRestoreFeedback] = useState('');
  const [playStorePricesBySku, setPlayStorePricesBySku] = useState<Record<string, string>>({});
  const [playBillingAvailable, setPlayBillingAvailable] = useState(false);
  const [checkoutResponse, setCheckoutResponse] = useState<BillingCheckoutResponse | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/billing/config')
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.providers) return;
        setBillingConfig(data as BillingConfigStatus);
        if (data.detectedCountryCode) {
          setCountryCode(data.detectedCountryCode);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // Query Google Play Billing SKUs when running inside Android TWA / Play Store
  useEffect(() => {
    let active = true;
    if (platform !== 'android_app') return () => undefined;

    const dgWindow = window as unknown as DigitalGoodsWindow;
    if (typeof dgWindow.getDigitalGoodsService !== 'function') {
      return () => undefined;
    }

    dgWindow
      .getDigitalGoodsService('https://play.google.com/billing')
      .then(async (service) => {
        if (!active || !service) return;
        setPlayBillingAvailable(true);
        if (typeof service.getDetails === 'function') {
          const details = await service.getDetails([...ALL_GOOGLE_PLAY_SKUS]);
          if (active && Array.isArray(details)) {
            const nextMap: Record<string, string> = {};
            for (const item of details) {
              if (item?.itemId && item?.price?.value && item.price.currency) {
                const numeric = Number(item.price.value);
                if (Number.isFinite(numeric)) {
                  try {
                    nextMap[item.itemId] = new Intl.NumberFormat('fr-FR', {
                      style: 'currency',
                      currency: item.price.currency,
                    }).format(numeric);
                  } catch {
                    nextMap[item.itemId] = `${item.price.value} ${item.price.currency}`;
                  }
                }
              }
            }
            setPlayStorePricesBySku(nextMap);
          }
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [platform]);

  const countryProfile = useMemo(() => getCountryPaymentProfile(countryCode), [countryCode]);
  const isAfricaWeb = platform === 'web' && isAfricanCountryProfile(countryProfile);

  const integralPlan: SubscriptionPlan = INTEGRAL_SUBSCRIPTION_PLAN;
  const activeGooglePlaySku = getGooglePlaySkuForPlan('premium', billingCycle);
  const activePlayStorePrice = playStorePricesBySku[activeGooglePlaySku] || null;
  const googlePlayManageUrl =
    billingConfig?.googlePlayManageUrl || GOOGLE_PLAY_MANAGE_SUBSCRIPTION_URL;

  const selectedPriceEur =
    billingCycle === 'annual'
      ? integralPlan.annualPriceEur || 99.9
      : integralPlan.monthlyPriceEur;

  // Store compliance: Android -> Google Play Billing only; iOS -> Apple StoreKit only; Web -> cards/PayPal/local mobile
  const availableMethods = useMemo(() => {
    if (platform === 'android_app') {
      return [PAYMENT_METHODS.google_play];
    }
    if (platform === 'ios_app') {
      return [PAYMENT_METHODS.apple_storekit];
    }
    if (isAfricaWeb) {
      const africaPreferred: PaymentMethodId[] = [
        'wave',
        'orange_money',
        'mtn_momo',
        'moov_money',
        'visa_mastercard',
        'paypal',
      ];
      const merged = Array.from(new Set([...africaPreferred, ...countryProfile.webMethods]));
      return merged.map((id) => PAYMENT_METHODS[id]).filter(Boolean);
    }
    return countryProfile.webMethods.map((id) => PAYMENT_METHODS[id]).filter(Boolean);
  }, [platform, isAfricaWeb, countryProfile]);

  useEffect(() => {
    if (!availableMethods.some((m) => m.id === selectedMethodId)) {
      setSelectedMethodId(availableMethods[0]?.id || 'visa_mastercard');
      setCheckoutResponse(null);
    }
  }, [availableMethods, selectedMethodId]);

  const activeMethod = PAYMENT_METHODS[selectedMethodId] || availableMethods[0];
  const activeProviderReadiness = billingConfig?.providers?.[activeMethod.providerId];

  const isVerifiedActive = Boolean(
    verifiedSubscription?.verifiedByProvider &&
      (verifiedSubscription.status === 'active' || verifiedSubscription.status === 'trialing')
  );

  const isGooglePlaySubscription =
    verifiedSubscription?.provider === 'google_play' || platform === 'android_app';

  const handleCheckout = async (isRenewal = false) => {
    const targetSku = getGooglePlaySkuForPlan('premium', billingCycle);
    const targetEur = selectedPriceEur;

    setError('');
    setRestoreFeedback('');
    setCheckoutResponse(null);

    if (platform === 'android_app' || platform === 'ios_app') {
      const storeEndpoint =
        platform === 'android_app'
          ? '/api/billing/stores/google-play/verify'
          : '/api/billing/stores/apple/verify';
      setPreparing(true);
      try {
        const dgWindow = window as unknown as DigitalGoodsWindow;
        if (
          platform === 'android_app' &&
          billingConfig?.providers?.google_play?.configured &&
          typeof dgWindow.getDigitalGoodsService === 'function' &&
          typeof PaymentRequest === 'function'
        ) {
          const service = await dgWindow.getDigitalGoodsService('https://play.google.com/billing');
          if (service) {
            const paymentRequest = new PaymentRequest(
              [
                {
                  supportedMethods: 'https://play.google.com/billing',
                  data: { sku: targetSku },
                },
              ],
              {
                total: {
                  label: `${isFf ? integralPlan.nameFf : integralPlan.nameFr} (${
                    billingCycle === 'annual' ? 'Annuel' : 'Mensuel'
                  })`,
                  amount: { currency: 'EUR', value: targetEur.toFixed(2) },
                },
              }
            );
            const paymentResponse = await paymentRequest.show();
            const details = (paymentResponse.details || {}) as { purchaseToken?: string };
            if (!details.purchaseToken) {
              await paymentResponse.complete('fail');
              throw new Error('Jeton Google Play non reçu.');
            }
            const verifyResp = await fetch(storeEndpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
              },
              body: JSON.stringify({
                purchaseToken: details.purchaseToken,
                sku: targetSku,
                accountEmail: accountEmail.trim() || undefined,
              }),
            });
            const verifyData = await verifyResp.json();
            if (!verifyResp.ok) {
              await paymentResponse.complete('fail');
              throw new Error(verifyData.error || 'Vérification Google Play impossible.');
            }
            await paymentResponse.complete('success');
            if (verifyData.subscription) {
              onSubscriptionUpdated(verifyData.subscription, verifyData.billingToken);
            }
            return;
          }
        }

        const resp = await fetch(storeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sku: targetSku }),
        });
        const data = await resp.json();
        const fallbackMsg =
          platform === 'android_app' && !playBillingAvailable
            ? `Google Play Billing est prêt pour la référence officielle ${targetSku}. Ouvrez Pulaagu depuis votre installation Google Play Android pour finaliser l’abonnement.`
            : data.error ||
              `Google Play Billing est configuré pour ${targetSku} et attend l’activation de votre compte de service Play Console.`;
        setCheckoutResponse({
          ready: false,
          simulated: false,
          planId: 'premium',
          paymentMethodId: platform === 'android_app' ? 'google_play' : 'apple_storekit',
          providerId: platform === 'android_app' ? 'google_play' : 'apple_storekit',
          countryCode: countryProfile.code,
          renewalMode: 'auto',
          amountEur: targetEur,
          localCurrency: 'EUR',
          estimatedLocalDisplay: playStorePricesBySku[targetSku] || formatEurPrice(targetEur),
          message: fallbackMsg,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setError(
            isFf
              ? 'Yoɓgol Google Play dartinaama ko adii tabitinde.'
              : 'Paiement Google Play annulé avant confirmation.'
          );
        } else {
          setError(err instanceof Error ? err.message : 'Erreur boutique mobile.');
        }
      } finally {
        setPreparing(false);
      }
      return;
    }

    // Web checkout
    setPreparing(true);
    try {
      const resp = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
        },
        body: JSON.stringify({
          tier: 'premium',
          billingCycle,
          paymentMethodId: activeMethod.id,
          countryCode: countryProfile.code,
          accountEmail: accountEmail.trim() || undefined,
          isRenewal,
        }),
      });
      const data = (await resp.json()) as BillingCheckoutResponse & { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Impossible de préparer le paiement.');
      }
      setCheckoutResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la préparation du paiement.');
    } finally {
      setPreparing(false);
    }
  };

  const handleRestorePurchases = async () => {
    setError('');
    setRestoreFeedback('');
    setRestoring(true);

    try {
      if (platform === 'android_app') {
        const dgWindow = window as unknown as DigitalGoodsWindow;
        if (typeof dgWindow.getDigitalGoodsService !== 'function') {
          setRestoreFeedback(
            isFf
              ? 'Google Play Billing woodaani tawo e ndee yamre Android.'
              : 'Google Play Billing n’est pas présent dans cette session. Ouvrez Pulaagu installé depuis Google Play pour restaurer vos achats.'
          );
          return;
        }

        const service = await dgWindow.getDigitalGoodsService('https://play.google.com/billing');
        if (!service || typeof service.listPurchases !== 'function') {
          setRestoreFeedback(
            'Service Google Play Billing indisponible sur cet appareil. Vérifiez votre compte Google Play.'
          );
          return;
        }

        const purchases = await service.listPurchases();
        if (!purchases || purchases.length === 0) {
          setRestoreFeedback('Aucun abonnement actif trouvé sur ce compte Google Play.');
          return;
        }

        const resp = await fetch('/api/billing/stores/google-play/restore', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
          },
          body: JSON.stringify({
            purchases,
            accountEmail: accountEmail.trim() || undefined,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || 'Impossible de restaurer les achats Google Play.');
        }

        if (data.restored && data.subscription) {
          onSubscriptionUpdated(data.subscription, data.billingToken);
          setRestoreFeedback('Abonnement Accès Intégral Illimité restauré et vérifié auprès de Google Play.');
        } else {
          setRestoreFeedback(data.message || 'Aucun abonnement actif trouvé pour ce compte.');
        }
        return;
      }

      if (billingToken) {
        const resp = await fetch('/api/billing/status', {
          headers: { Authorization: `Bearer ${billingToken}` },
        });
        const data = await resp.json();
        if (resp.ok && data.subscription?.verifiedByProvider) {
          onSubscriptionUpdated(data.subscription);
          setRestoreFeedback('Statut de votre abonnement Accès Intégral Illimité vérifié auprès du serveur.');
        } else {
          setRestoreFeedback(
            'Aucun abonnement payant actif détecté. Votre accès Découverte (20 min / jour) et les cartes vitales handicap restent actifs.'
          );
        }
      } else {
        setRestoreFeedback(
          'Pour restaurer votre abonnement Accès Intégral Illimité (Apple App Store ou Google Play), connectez-vous avec le compte boutique utilisé lors de l’achat.'
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la restauration des achats.'
      );
    } finally {
      setRestoring(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!billingToken) return;
    setError('');
    setCancelLoading(true);
    try {
      const resp = await fetch('/api/billing/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${billingToken}`,
        },
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Impossible de résilier l’abonnement.');
      }
      if (data.subscription) {
        onSubscriptionUpdated(data.subscription);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la résiliation.');
    } finally {
      setCancelLoading(false);
    }
  };

  const getMethodIcon = (id: PaymentMethodId) => {
    if (id === 'visa_mastercard') return <CreditCard className="w-4 h-4 shrink-0" />;
    if (id === 'paypal') return <Wallet className="w-4 h-4 shrink-0" />;
    return <Smartphone className="w-4 h-4 shrink-0" />;
  };

  const cycleSuffix =
    billingCycle === 'annual'
      ? isFf
        ? '/ hitaande'
        : '/ an'
      : isFf
      ? '/ lewru'
      : '/ mois';

  const formattedCtaPrice =
    platform === 'android_app' && activePlayStorePrice
      ? `${activePlayStorePrice} ${cycleSuffix}`
      : `${formatEurPrice(selectedPriceEur)} ${cycleSuffix}`;

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-7 sm:py-10 space-y-7">
      <AccountPanel />
      {/* Status & Feedback Banners */}
      {verifyingCheckout && (
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl px-4 py-3 text-xs text-[#064E3B] dark:text-[#6EE7B7] flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#B45309] dark:text-[#FDE047]" />
          <span>{t.subStripeVerifying}</span>
        </div>
      )}

      {checkoutFeedback && (
        <div className="bg-[#FFFBEB] dark:bg-[#D4AF37]/20 border border-[#FDE68A] dark:border-[#D4AF37]/35 rounded-2xl px-4 py-3 text-xs text-[#92400E] dark:text-[#FDE047] flex items-center justify-between gap-2">
          <span>{checkoutFeedback}</span>
          <button
            type="button"
            onClick={onClearCheckoutFeedback}
            className="font-semibold underline shrink-0 min-h-[36px] px-2"
          >
            OK
          </button>
        </div>
      )}

      {restoreFeedback && (
        <div className="bg-white dark:bg-[#10201B] border border-[#D4B059]/45 rounded-2xl px-4 py-3 text-xs text-[#064E3B] dark:text-[#EED285] flex items-center justify-between gap-2">
          <span>{restoreFeedback}</span>
          <button
            type="button"
            onClick={() => setRestoreFeedback('')}
            className="font-semibold underline shrink-0 min-h-[36px] px-2"
          >
            OK
          </button>
        </div>
      )}

      {/* Active Verified Subscription Banner */}
      {verifiedSubscription?.verifiedByProvider && (
        <div className="bg-white dark:bg-[#10201B] border border-[#064E3B]/30 dark:border-[#D4B059]/45 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] dark:text-[#6EE7B7]">
              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
              <span>
                {verifiedSubscription.cancelAtPeriodEnd
                  ? 'Abonnement actif (annulation programmée en fin de période)'
                  : t.subStripeActiveLabel}
              </span>
            </div>
            <div className="font-display text-lg font-bold text-[#064E3B] dark:text-[#EED285]">
              {isFf ? integralPlan.nameFf : integralPlan.nameFr}
            </div>
            {verifiedSubscription.currentPeriodEnd && (
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                Échéance :{' '}
                {new Date(verifiedSubscription.currentPeriodEnd).toLocaleDateString('fr-FR')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {verifiedSubscription.provider === 'google_play' ? (
              <a
                href={googlePlayManageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#152923] text-[#92400E] dark:text-[#FDE047] border border-[#D4AF37]/40 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Gérer dans Google Play</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              verifiedSubscription.renewalMode === 'auto' &&
              verifiedSubscription.status === 'active' && (
                <button
                  type="button"
                  onClick={handleCancelSubscription}
                  disabled={cancelLoading}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#152923] text-[#92400E] dark:text-[#FDE047] border border-[#D4AF37]/40 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {cancelLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{t.subStripeCancelBtn}</span>
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Hero Header + Billing Cycle Toggle (Mensuel 29,90 €) */}
      <header className="rounded-[28px] bg-gradient-to-b from-[#072E22] via-[#06261C] to-[#041B14] border border-[#D4B059]/60 p-6 sm:p-8 text-center text-[#FAF5EA] space-y-5 shadow-[0_24px_60px_-24px_rgba(4,27,20,0.6)]">
        <div className="flex justify-center">
          <div className="p-1.5 rounded-2xl border border-[#D4B059]/45 bg-[#041B14]/70">
            <PulaarLogo size={46} />
          </div>
        </div>

        <div className="space-y-2 max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EED285]">
            {isFf
              ? 'Abonee Gooto Laaɓtuɗo · Alaa Kumpa'
              : 'Un seul abonnement unique, simple et transparent'}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF5EA]">
            {isFf
              ? 'Pulaagu · Naatgol Timmungol Alaa Keeri'
              : 'Pulaagu · Accès Intégral Illimité'}
          </h1>
          <p className="text-xs sm:text-sm text-[#FAF5EA]/85 leading-relaxed">
            {isFf
              ? 'Hojomaaji 20 ñalnde kala ko meere, e kaarte ballal weeyo fof ko meere haa abada. Abonee gooto 29,90 € / lewru ina uddita 100 % Pulaagu tawa alaa keeri.'
              : 'Profitez de 20 minutes gratuites par jour et de toutes les cartes vitales d’accessibilité handicap gratuites à vie. Passez à l’abonnement unique à 29,90 € / mois (sans engagement, résiliable à tout moment) pour débloquer 100 % de Pulaagu en illimité.'}
          </p>
        </div>

      </header>

      {/* 2 Clean Cards: Découverte Gratuite (20 min / jour) & Accès Intégral Illimité (29,90 € / mois) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {TWO_TIER_PLANS.map((plan) => {
          const isFree = plan.id === FREE_DISCOVERY_PLAN.id;
          const isIntegral = !isFree;
          const eurAmount =
            billingCycle === 'annual'
              ? plan.annualPriceEur || 99.9
              : plan.monthlyPriceEur;
          const sku = isIntegral ? getGooglePlaySkuForPlan('premium', billingCycle) : '';
          const playPrice = sku ? playStorePricesBySku[sku] : null;
          const displayPrice =
            platform === 'android_app' && playPrice ? playPrice : formatEurPrice(eurAmount);
          const features = isFf ? plan.featuresFf : plan.featuresFr;

          return (
            <article
              key={plan.id}
              className={`relative rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all ${
                isIntegral
                  ? 'bg-gradient-to-b from-[#072E22] via-[#06261C] to-[#041B14] text-[#FAF5EA] border-[#EED285] ring-2 ring-[#D4B059]/40 shadow-[0_24px_50px_-20px_rgba(4,27,20,0.65)]'
                  : 'bg-white dark:bg-[#0E201A] text-[#0D3B2E] dark:text-[#FAF5EA] border-[#E6DFD1] dark:border-[#1F352C] shadow-xs'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div
                      className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
                        isIntegral
                          ? 'text-[#EED285]'
                          : 'text-[#059669] dark:text-[#6EE7B7]'
                      }`}
                    >
                      {isFf ? plan.badgeFf : plan.badgeFr}
                    </div>
                    <h2
                      className={`font-display text-2xl sm:text-3xl font-bold mt-1 ${
                        isIntegral ? 'text-[#FAF5EA]' : 'text-[#0D3B2E] dark:text-[#FAF5EA]'
                      }`}
                    >
                      {isFf ? plan.nameFf : plan.nameFr}
                    </h2>
                  </div>
                  {isIntegral ? (
                    <Crown className="w-6 h-6 text-[#EED285] shrink-0" />
                  ) : (
                    <HeartHandshake className="w-6 h-6 text-[#059669] dark:text-[#6EE7B7] shrink-0" />
                  )}
                </div>

                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    isIntegral
                      ? 'text-[#FAF5EA]/85'
                      : 'text-[#44544D] dark:text-[#B4C8BF]'
                  }`}
                >
                  {isFf ? plan.mottoFf : plan.mottoFr}
                </p>

                {/* Price Block (EUR only on Web, native store currency on Android Play Store — zero FCFA) */}
                <div
                  className={`py-4 border-y ${
                    isIntegral
                      ? 'border-[#D4B059]/30'
                      : 'border-[#EFE5D1] dark:border-[#1F352C]'
                  } space-y-1.5`}
                >
                  {isFree ? (
                    <>
                      <div className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
                        0 € <span className="text-sm font-medium opacity-75">/ à vie</span>
                      </div>
                      <p className="text-xs font-medium text-[#059669] dark:text-[#6EE7B7]">
                        20 minutes par jour d’exploration libre + Cartes vitales handicap offertes à vie
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-display text-4xl sm:text-5xl font-bold tabular-nums text-[#EED285]">
                          {displayPrice}
                        </span>
                        <span className="text-sm font-medium text-[#FAF5EA]/85">{cycleSuffix}</span>
                      </div>
                      <p className="text-xs text-[#EED285]/90">
                        {billingCycle === 'annual'
                          ? 'Soit 8,33 € / mois · Annulable à tout moment'
                          : 'Abonnement mensuel sans engagement · Résiliable à tout moment'}
                      </p>
                    </>
                  )}
                </div>

                {/* Feature List */}
                <ul className="space-y-3">
                  {features.map((feat) => (
                    <li
                      key={feat}
                      className={`flex items-start gap-2.5 text-xs sm:text-sm leading-snug ${
                        isIntegral
                          ? 'text-[#FAF5EA]/94'
                          : 'text-[#22322B] dark:text-[#E2ECE7]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          isIntegral
                            ? 'bg-[#D4B059]/22 border border-[#EED285]/60 text-[#EED285]'
                            : 'bg-[#0D3B2E]/10 dark:bg-[#D4B059]/20 text-[#0D3B2E] dark:text-[#EED285]'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card Action */}
              {isFree ? (
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] px-4 py-3.5 text-center text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#EED285] min-h-[48px] flex items-center justify-center">
                  Actif automatiquement dès l’ouverture
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutResponse(null);
                    setError('');
                    document
                      .getElementById('pulaar-payment-panel')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full min-h-[48px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#EED285] via-[#F4DC9A] to-[#C89B3E] text-[#06261C] text-sm font-bold hover:brightness-105 transition-all shadow-md"
                >
                  {isFf
                    ? `Suɓo Naatgol Timmungol · ${formattedCtaPrice}`
                    : `Choisir l’Accès Intégral · ${formattedCtaPrice}`}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* Secure Checkout & Restore Purchases Panel */}
      <section
        id="pulaar-payment-panel"
        aria-label="Activer l’Accès Intégral Illimité"
        className="rounded-[24px] bg-gradient-to-b from-[#072E22] to-[#041B14] text-[#FAF5EA] border border-[#D4B059]/60 p-6 sm:p-8 space-y-5 shadow-lg"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#D4B059]/25 pb-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#EED285]">
              {platform === 'android_app'
                ? 'Facturation officielle Google Play'
                : platform === 'ios_app'
                ? 'Facturation officielle Apple App Store'
                : 'Paiement sécurisé'}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAF5EA]">
              {isFf ? integralPlan.nameFf : integralPlan.nameFr} — {formattedCtaPrice}
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-[#EED285]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {platform === 'android_app'
                ? 'Sécurisé exclusivement par Google Play Billing'
                : 'Vérification serveur réelle · Résiliable en 1 clic'}
            </span>
          </div>
        </div>

        {/* Payment Methods Grid */}
        <div
          role="radiogroup"
          aria-label="Choisir votre moyen de paiement"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
        >
          {availableMethods.map((method) => {
            const isSelected = activeMethod.id === method.id;
            const providerReady = billingConfig?.providers?.[method.providerId]?.configured;
            return (
              <button
                key={method.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  setSelectedMethodId(method.id);
                  setCheckoutResponse(null);
                  setError('');
                }}
                className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all min-h-[64px] ${
                  isSelected
                    ? 'bg-[#0D3B2E] border-[#EED285] ring-1 ring-[#EED285]/45 text-[#FAF5EA]'
                    : 'bg-[#041B14]/75 border-[#D4B059]/25 text-[#FAF5EA]/85 hover:border-[#D4B059]/55'
                }`}
              >
                <span className={`mt-0.5 ${isSelected ? 'text-[#EED285]' : 'text-[#D4B059]/75'}`}>
                  {getMethodIcon(method.id)}
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs sm:text-sm font-semibold text-[#FAF5EA] leading-snug">
                    {isFf ? method.nameFf : method.nameFr}
                  </span>
                  <span className="block text-[11px] text-[#FAF5EA]/70 leading-snug">
                    {isFf ? method.subtitleFf : method.subtitleFr}
                  </span>
                  <span className="block text-[10px] text-[#EED285]/80 pt-0.5">
                    {providerReady ? 'API connectée' : `Prêt · ${method.providerDisplay}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Optional cross-device sync email on Web only */}
        {platform === 'web' && !isVerifiedActive && (
          <div className="space-y-1.5 max-w-md">
            <label
              htmlFor="pulaar-sync-email"
              className="block text-xs font-medium text-[#FAF5EA]/82"
            >
              E-mail de synchronisation multi-appareils (facultatif)
            </label>
            <input
              id="pulaar-sync-email"
              type="email"
              value={accountEmail}
              onChange={(e) => setAccountEmail(e.target.value)}
              placeholder="vous@exemple.com"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#041B14]/85 border border-[#D4B059]/40 text-sm text-[#FAF5EA] placeholder:text-[#FAF5EA]/40 focus:outline-none focus:ring-2 focus:ring-[#EED285]"
            />
          </div>
        )}

        {/* Primary Golden Checkout CTA + Restaurer mes achats */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => void handleCheckout(false)}
            disabled={preparing}
            className="flex-1 min-h-[52px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#CFA74F] via-[#F0D589] to-[#C89F45] text-[#052319] text-sm sm:text-[15px] font-bold hover:brightness-105 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2.5 shadow-[0_12px_30px_-10px_rgba(212,176,89,0.55)] disabled:opacity-60"
          >
            {preparing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
            <span>
              {isFf
                ? `Aboneede · ${formattedCtaPrice}`
                : `Activer l’Accès Intégral Illimité · ${formattedCtaPrice}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleRestorePurchases()}
            disabled={restoring}
            className="min-h-[52px] px-5 py-3 rounded-2xl border border-[#D4B059]/50 bg-[#041B14]/75 hover:bg-[#0D3B2E] text-xs sm:text-sm font-semibold text-[#EED285] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {restoring ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>{isFf ? 'Artir soodgol am' : 'Restaurer mes achats'}</span>
          </button>

          {isGooglePlaySubscription && (
            <a
              href={googlePlayManageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[52px] px-4 py-3 rounded-2xl border border-[#D4B059]/35 hover:bg-[#0D3B2E]/60 text-xs sm:text-sm font-medium text-[#FAF5EA]/88 inline-flex items-center justify-center gap-1.5"
            >
              <span>Gérer sur Google Play</span>
              <ExternalLink className="w-4 h-4 text-[#EED285]" />
            </a>
          )}
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-xs text-red-900 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Honest Provider Status / Redirect Card (EUR only — zero FCFA) */}
      {checkoutResponse && (
        <div className="bg-white dark:bg-[#10201B] border border-[#D4AF37]/50 rounded-2xl p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-base font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
              <ShieldCheck className="w-5 h-5 text-[#B45309] dark:text-[#FDE047] shrink-0" />
              <span>{t.subPreviewTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutResponse(null)}
              aria-label={t.subPreviewClose}
              className="p-2 rounded-lg text-[#475569] dark:text-[#9AB2A7] hover:bg-[#F1F6F3] dark:hover:bg-[#1F382F] min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
            <div>
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">Formule</div>
              <div className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                {integralPlan.nameFr}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">Moyen sélectionné</div>
              <div className="font-semibold text-[#0F1F1A] dark:text-[#ECFDF5]">
                {PAYMENT_METHODS[checkoutResponse.paymentMethodId]?.nameFr ||
                  checkoutResponse.paymentMethodId}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">{t.subPreviewAmount}</div>
              <div className="font-semibold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums">
                {formatEurPrice(checkoutResponse.amountEur)} {cycleSuffix}
              </div>
            </div>
          </div>

          {checkoutResponse.ready && checkoutResponse.checkoutUrl && platform === 'web' ? (
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <a
                href={checkoutResponse.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-sm font-semibold"
              >
                <span>{t.subStripeProceedBtn}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                {activeProviderReadiness?.label}
              </span>
            </div>
          ) : (
            <div className="bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] rounded-xl px-4 py-3 text-xs text-[#334155] dark:text-[#B4C8BF] leading-relaxed">
              {checkoutResponse.message}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
