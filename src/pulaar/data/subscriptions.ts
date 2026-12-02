import type { BillingCycle, SubscriptionPlan, SubscriptionTierId } from '../types/pulaar';

export const GOOGLE_PLAY_OFFICIAL_SKUS = {
  integral_monthly: 'pulaar_integral_mensuel',
  integral_annual: 'pulaar_integral_annuel',
  // Legacy SKU aliases kept strictly for restoring historical store purchases
  standard_monthly: 'pulaar_integral_mensuel',
  standard_annual: 'pulaar_integral_annuel',
  premium_monthly: 'pulaar_integral_mensuel',
  premium_annual: 'pulaar_integral_annuel',
} as const;

export const ALL_GOOGLE_PLAY_SKUS: string[] = [
  GOOGLE_PLAY_OFFICIAL_SKUS.integral_monthly,
  GOOGLE_PLAY_OFFICIAL_SKUS.integral_annual,
  'pulaar_premium',
  'pulaar_premium_mensuel',
  'pulaar_premium_annuel',
  'pulaar_standard_mensuel',
  'pulaar_standard_annuel',
];

export const FREE_DISCOVERY_PLAN: SubscriptionPlan = {
  id: 'free',
  tier: 'free',
  nameFr: 'Découverte Gratuite',
  nameFf: 'Yiytugol Meere',
  mottoFr:
    '« 20 minutes par jour d’exploration libre, et toutes les cartes vitales d’accessibilité handicap gratuites à vie. »',
  mottoFf:
    '« Hojomaaji 20 ñalnde kala ngam yiytude Pulaagu, e kaarte ballal weeyo fof ko meere haa abada. »',
  commitmentFr: '0 € · Sans carte bancaire · Décompte silencieux renouvelé chaque jour à minuit.',
  commitmentFf: '0 € · Alaa kartal banke · Hesɗitinaa ñalnde kala hakkunde jamma.',
  monthlyPriceEur: 0,
  monthlyCents: 0,
  annualPriceEur: 0,
  badgeFr: '20 min / jour + Handicap gratuit à vie',
  badgeFf: 'Hoj. 20 / ñalnde + Ballal meere',
  featuresFr: [
    '20 minutes par jour d’exploration libre et silencieuse (sans blocage pendant la phase de test Google Play).',
    'Toutes les Cartes vitales d’accessibilité handicap gratuites à vie (CAA, Aveugle & Malvoyant, Sourd & Malentendant).',
    'Découverte libre de la Lettre Ouverte EEH, de l’Hommage à Papa Malick Dieng et des 195 pays.',
    'Accès immédiat à la voix d’homme Charon, au calcul mental et aux quiz.',
  ],
  featuresFf: [
    'Hojomaaji 20 ñalnde kala ngam yiytude Pulaagu e deeƴre (alaa uddol e sahaa ƴeewndo Google Play).',
    'Kaarte ballal weeyo fof ko meere haa abada (CAA, Ɓe njiyataa e Ɓe nanataa).',
    'Yiytugol Ɓataake EEH, Teddungal Papa Malick Dieng e leyɗeele 195.',
    'Daande gorko Charon, hiisa hakkille e ƴeewndooji.',
  ],
};

export const INTEGRAL_SUBSCRIPTION_PLAN: SubscriptionPlan = {
  id: 'premium',
  tier: 'premium',
  nameFr: 'Accès Intégral Illimité',
  nameFf: 'Naatgol Timmungol Alaa Keeri',
  mottoFr:
    '« Un seul abonnement unique pour débloquer 100 % de Pulaagu en illimité, sur tous vos appareils. »',
  mottoFf:
    '« Abonee gooto tan ngam udditde 100 % Pulaagu tawa alaa keeri, e kaɓirɗe maa fof. »',
  commitmentFr: '29,90 € / mois · Abonnement mensuel sans engagement, résiliable à tout moment.',
  commitmentFf: '29,90 € / lewru · Waawi dartineede sahaa kala.',
  monthlyPriceEur: 29.90,
  monthlyCents: 2990,
  annualPriceEur: 99.9,
  googlePlaySkuMonthly: GOOGLE_PLAY_OFFICIAL_SKUS.integral_monthly,
  googlePlaySkuAnnual: GOOGLE_PLAY_OFFICIAL_SKUS.integral_annual,
  badgeFr: 'Abonnement unique · 100 % Illimité',
  badgeFf: 'Abonee gooto · 100 % Alaa Keeri',
  featuresFr: [
    'Accès illimité au moteur de recherche écrit en Pulaar.',
    'Toutes les variantes du Pulaar / Fulfulde.',
    'Traduction écrite et vocale dans toutes les langues du monde.',
    'Mode accessibilité malvoyants & malentendants.',
    'Contenu culturel complet.',
    'Galeries multi-photos HD et recherche encyclopédique universelle illimitée (195 pays, tenues traditionnelles répertoriées dans chaque pays, fruits, légumes et objets du monde).',
    'Toutes les variantes Pulaar / Fulfulde (Fuuta Tooro, Fouta-Djalon, Maasina, Liptako, Adamaoua, Borgou) et toutes les langues du monde.',
    'Voix d’homme Charon fluide et sans coupure en lecture et dialogue vocal illimités, avec sous-titres synchronisés.',
    'Convertisseur de monnaie écrit et vocal (195 devises), Caméra & Photo IA illimitée, Calcul mental et Caisse & Rendu de monnaie.',
    'Métiers & Savoir-faire du monde, Quiz Infinis ∞, Lettre Ouverte EEH et Hommage à Papa Malick Dieng.',
    'Mode hors ligne complet, sauvegarde illimitée des Favoris et toutes les Cartes vitales handicap incluses gratuitement à vie.',
  ],
  featuresFf: [
    'Nate HD keewɗe e njiylawu gannde aduna alaa keeri (leyɗeele 195, comci aada kala leydi, ɓiɓɓe leɗɗe, leekum e kuuje aduna).',
    'Calɗi Pulaar / Fulfulde fof (Fuuta Tooro, Fuuta Jaloo, Maasina, Liptako, Adamawa, Borgou) e ɗemɗe winndere fof.',
    'Daande gorko Charon laaɓtunde alaa keeri e binndi njokkondirɗi.',
    'Wayloore kaalis winndaande e haala (kaalis leyɗeele 195), Kameraa IA alaa keeri, Hiisa hakkille e Keesu.',
    'Golle & Ñeeñal aduna, Ƴeewndo Alaa Keeri ∞, Ɓataake EEH e Teddungal Papa Malick Dieng.',
    'Huutoragol tawa internet alaa, Cuɓaaɗe alaa keeri e kaarte ballal weeyo ko meere haa abada.',
  ],
};

// Backward-compatible aliases pointing to the single unified 29,90 € plan
export const PREMIUM_SUBSCRIPTION_PLAN: SubscriptionPlan = INTEGRAL_SUBSCRIPTION_PLAN;
export const STANDARD_SUBSCRIPTION_PLAN: SubscriptionPlan = INTEGRAL_SUBSCRIPTION_PLAN;

export const TWO_TIER_PLANS: SubscriptionPlan[] = [
  FREE_DISCOVERY_PLAN,
  INTEGRAL_SUBSCRIPTION_PLAN,
];

export const THREE_TIER_PLANS: SubscriptionPlan[] = TWO_TIER_PLANS;
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = TWO_TIER_PLANS;

export function formatEurPrice(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export function getGooglePlaySkuForPlan(
  _tier: Exclude<SubscriptionTierId, 'free'>,
  cycle: BillingCycle
): string {
  return cycle === 'annual'
    ? GOOGLE_PLAY_OFFICIAL_SKUS.integral_annual
    : GOOGLE_PLAY_OFFICIAL_SKUS.integral_monthly;
}

export function resolvePlanFromGooglePlaySku(sku: string): {
  tier: Exclude<SubscriptionTierId, 'free'>;
  cycle: BillingCycle;
} {
  const s = (sku || '').toLowerCase();
  if (s.includes('annuel') || s.includes('annual') || s.includes('year')) {
    return { tier: 'premium', cycle: 'annual' };
  }
  return { tier: 'premium', cycle: 'monthly' };
}
