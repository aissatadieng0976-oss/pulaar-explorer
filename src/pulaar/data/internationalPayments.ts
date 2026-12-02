// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type {
  BillingPlatform,
  PaymentMethodId,
  PaymentProviderId,
  RenewalMode,
} from '../types/pulaar';

export const PULAAR_MONTHLY_EUR = 29.90;
export const PULAAR_MONTHLY_CENTS = 999;
export const STORE_PRODUCT_SKU = 'pulaar_premium';
export const STORE_BASE_PLAN_ID = 'mensuel';
export const GOOGLE_PLAY_PACKAGE_NAME = 'app.pulaar.mobile';
export const GOOGLE_PLAY_MANAGE_SUBSCRIPTION_URL =
  'https://play.google.com/store/account/subscriptions?sku=pulaar_premium&package=app.pulaar.mobile';

export interface PaymentMethodDefinition {
  id: PaymentMethodId;
  nameFr: string;
  nameFf: string;
  subtitleFr: string;
  subtitleFf: string;
  providerId: PaymentProviderId;
  providerDisplay: string;
  renewalMode: RenewalMode;
  channel: 'web' | 'android_app' | 'ios_app';
}

export interface CountryPaymentProfile {
  code: string;
  nameFr: string;
  nameFf: string;
  regionFr: string;
  currencyCode: string;
  currencySymbol: string;
  /** Indicative reference rate from 1 EUR (final rate confirmed by the PSP at checkout). */
  indicativeRatePerEur: number;
  decimals: 0 | 2;
  webMethods: PaymentMethodId[];
}

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodDefinition> = {
  visa_mastercard: {
    id: 'visa_mastercard',
    nameFr: 'Visa / Mastercard',
    nameFf: 'Kartal Visa / Mastercard',
    subtitleFr: 'Carte bancaire internationale · Prélèvement mensuel',
    subtitleFf: 'Kartal banke winndere · Yoɓde lewru kala',
    providerId: 'mollie_cards',
    providerDisplay: 'Mollie / Payplug (UE)',
    renewalMode: 'auto',
    channel: 'web',
  },
  paypal: {
    id: 'paypal',
    nameFr: 'PayPal',
    nameFf: 'PayPal',
    subtitleFr: 'Compte PayPal ou carte · Renouvellement automatique',
    subtitleFf: 'Kontu PayPal · Hesɗitinol e hoore mum',
    providerId: 'paypal',
    providerDisplay: 'PayPal Business',
    renewalMode: 'auto',
    channel: 'web',
  },
  wave: {
    id: 'wave',
    nameFr: 'Wave',
    nameFf: 'Wave',
    subtitleFr: 'Mobile Money · Renouvellement manuel (30 jours)',
    subtitleFf: 'Kaalis cinndel · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'cinetpay',
    providerDisplay: 'CinetPay / PawaPay',
    renewalMode: 'manual',
    channel: 'web',
  },
  orange_money: {
    id: 'orange_money',
    nameFr: 'Orange Money',
    nameFf: 'Orange Money',
    subtitleFr: 'Mobile Money · Renouvellement manuel (30 jours)',
    subtitleFf: 'Kaalis cinndel · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'pawapay',
    providerDisplay: 'PawaPay / CinetPay',
    renewalMode: 'manual',
    channel: 'web',
  },
  mtn_momo: {
    id: 'mtn_momo',
    nameFr: 'MTN Mobile Money',
    nameFf: 'MTN Mobile Money',
    subtitleFr: 'Mobile Money · Renouvellement manuel (30 jours)',
    subtitleFf: 'Kaalis cinndel · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'pawapay',
    providerDisplay: 'PawaPay / CinetPay',
    renewalMode: 'manual',
    channel: 'web',
  },
  mpesa: {
    id: 'mpesa',
    nameFr: 'M-Pesa',
    nameFf: 'M-Pesa',
    subtitleFr: 'Mobile Money · Renouvellement manuel (30 jours)',
    subtitleFf: 'Kaalis cinndel · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'pawapay',
    providerDisplay: 'PawaPay / Flutterwave',
    renewalMode: 'manual',
    channel: 'web',
  },
  mru_mobile: {
    id: 'mru_mobile',
    nameFr: 'Paiement MRU (Bankily, Masrvi, Sedad)',
    nameFf: 'Yoɓde MRU (Bankily, Masrvi, Sedad)',
    subtitleFr: 'Ouguiya mauritanien · Renouvellement manuel (30 jours)',
    subtitleFf: 'Ugiya Muritani · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'mru_gateway',
    providerDisplay: 'B-PAY (BPM) / Moosyl',
    renewalMode: 'manual',
    channel: 'web',
  },
  moov_money: {
    id: 'moov_money',
    nameFr: 'Moov Money',
    nameFf: 'Moov Money',
    subtitleFr: 'Mobile Money · Renouvellement manuel (30 jours)',
    subtitleFf: 'Kaalis cinndel · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'pawapay',
    providerDisplay: 'PawaPay / CinetPay',
    renewalMode: 'manual',
    channel: 'web',
  },
  airtel_money: {
    id: 'airtel_money',
    nameFr: 'Airtel Money',
    nameFf: 'Airtel Money',
    subtitleFr: 'Mobile Money · Renouvellement manuel (30 jours)',
    subtitleFf: 'Kaalis cinndel · Hesɗitinol e junngo (balɗe 30)',
    providerId: 'pawapay',
    providerDisplay: 'PawaPay / Flutterwave',
    renewalMode: 'manual',
    channel: 'web',
  },
  google_play: {
    id: 'google_play',
    nameFr: 'Google Play Billing',
    nameFf: 'Google Play Billing',
    subtitleFr: 'Pulaar Premium · Forfait mensuel · Renouvellement automatique',
    subtitleFf: 'Pulaar Premium · Lewru kala · Hesɗitinol e hoore mum',
    providerId: 'google_play',
    providerDisplay: 'Google Play',
    renewalMode: 'auto',
    channel: 'android_app',
  },
  apple_storekit: {
    id: 'apple_storekit',
    nameFr: 'Apple StoreKit (App Store)',
    nameFf: 'Apple StoreKit (App Store)',
    subtitleFr: 'Abonnement officiel iOS · Gestion dans l’App Store',
    subtitleFf: 'Coggital iOS · Toppitagol e App Store',
    providerId: 'apple_storekit',
    providerDisplay: 'Apple App Store',
    renewalMode: 'auto',
    channel: 'ios_app',
  },
};

export const COUNTRY_PAYMENT_PROFILES: CountryPaymentProfile[] = [
  {
    code: 'FR',
    nameFr: 'France',
    nameFf: 'Farayse',
    regionFr: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    indicativeRatePerEur: 1,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'SN',
    nameFr: 'Sénégal',
    nameFf: 'Senegaal',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['wave', 'orange_money', 'mtn_momo', 'moov_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'MR',
    nameFr: 'Mauritanie',
    nameFf: 'Muritani',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'MRU',
    currencySymbol: 'MRU',
    indicativeRatePerEur: 43,
    decimals: 0,
    webMethods: ['mru_mobile', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'ML',
    nameFr: 'Mali',
    nameFf: 'Mali',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['orange_money', 'moov_money', 'wave', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'GN',
    nameFr: 'Guinée',
    nameFf: 'Gine',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'GNF',
    currencySymbol: 'GNF',
    indicativeRatePerEur: 9350,
    decimals: 0,
    webMethods: ['orange_money', 'mtn_momo', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'CI',
    nameFr: 'Côte d’Ivoire',
    nameFf: 'Kodduwaar',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['wave', 'orange_money', 'mtn_momo', 'moov_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'BF',
    nameFr: 'Burkina Faso',
    nameFf: 'Burkinaa Fasoo',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['orange_money', 'moov_money', 'wave', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'NE',
    nameFr: 'Niger',
    nameFf: 'Niiseer',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['airtel_money', 'moov_money', 'orange_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'CM',
    nameFr: 'Cameroun',
    nameFf: 'Kameruun',
    regionFr: 'Afrique centrale',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['orange_money', 'mtn_momo', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'TD',
    nameFr: 'Tchad',
    nameFf: 'Caad',
    regionFr: 'Afrique centrale',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['airtel_money', 'moov_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'BJ',
    nameFr: 'Bénin',
    nameFf: 'Beneŋ',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['mtn_momo', 'moov_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'TG',
    nameFr: 'Togo',
    nameFf: 'Togoo',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'XOF',
    currencySymbol: 'FCFA',
    indicativeRatePerEur: 655.957,
    decimals: 0,
    webMethods: ['moov_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'NG',
    nameFr: 'Nigeria',
    nameFf: 'Nijeeriyaa',
    regionFr: 'Afrique de l’Ouest',
    currencyCode: 'NGN',
    currencySymbol: '₦',
    indicativeRatePerEur: 1700,
    decimals: 0,
    webMethods: ['mtn_momo', 'airtel_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'KE',
    nameFr: 'Kenya',
    nameFf: 'Keñaa',
    regionFr: 'Afrique de l’Est',
    currencyCode: 'KES',
    currencySymbol: 'KES',
    indicativeRatePerEur: 140,
    decimals: 0,
    webMethods: ['mpesa', 'airtel_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'TZ',
    nameFr: 'Tanzanie',
    nameFf: 'Tansanii',
    regionFr: 'Afrique de l’Est',
    currencyCode: 'TZS',
    currencySymbol: 'TZS',
    indicativeRatePerEur: 2850,
    decimals: 0,
    webMethods: ['mpesa', 'airtel_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'CD',
    nameFr: 'RD Congo',
    nameFf: 'Konngo (RDC)',
    regionFr: 'Afrique centrale',
    currencyCode: 'USD',
    currencySymbol: '$',
    indicativeRatePerEur: 1.08,
    decimals: 2,
    webMethods: ['mpesa', 'orange_money', 'airtel_money', 'visa_mastercard', 'paypal'],
  },
  {
    code: 'BE',
    nameFr: 'Belgique',
    nameFf: 'Beljik',
    regionFr: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    indicativeRatePerEur: 1,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'CH',
    nameFr: 'Suisse',
    nameFf: 'Suwis',
    regionFr: 'Europe',
    currencyCode: 'CHF',
    currencySymbol: 'CHF',
    indicativeRatePerEur: 0.94,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'GB',
    nameFr: 'Royaume-Uni',
    nameFf: 'Laamaandi Dentundi',
    regionFr: 'Europe',
    currencyCode: 'GBP',
    currencySymbol: '£',
    indicativeRatePerEur: 0.85,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'US',
    nameFr: 'États-Unis',
    nameFf: 'Dowlaaji Dentuɗi',
    regionFr: 'Amérique du Nord',
    currencyCode: 'USD',
    currencySymbol: '$',
    indicativeRatePerEur: 1.08,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'CA',
    nameFr: 'Canada',
    nameFf: 'Kanadaa',
    regionFr: 'Amérique du Nord',
    currencyCode: 'CAD',
    currencySymbol: 'CA$',
    indicativeRatePerEur: 1.5,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'MA',
    nameFr: 'Maroc',
    nameFf: 'Maruk',
    regionFr: 'Afrique du Nord',
    currencyCode: 'MAD',
    currencySymbol: 'MAD',
    indicativeRatePerEur: 10.8,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
  {
    code: 'INTL',
    nameFr: 'Autre pays (International)',
    nameFf: 'Leydi goɗndi (Winndere)',
    regionFr: 'International',
    currencyCode: 'EUR',
    currencySymbol: '€',
    indicativeRatePerEur: 1,
    decimals: 2,
    webMethods: ['visa_mastercard', 'paypal'],
  },
];

export function getCountryPaymentProfile(countryCode: string | null | undefined): CountryPaymentProfile {
  const normalized = (countryCode || '').trim().toUpperCase();
  return (
    COUNTRY_PAYMENT_PROFILES.find((c) => c.code === normalized) ||
    COUNTRY_PAYMENT_PROFILES[COUNTRY_PAYMENT_PROFILES.length - 1]
  );
}

/**
 * Formats the 29,90 € monthly subscription into an indicative local currency amount.
 * Final currency conversion is always executed and displayed by the payment provider at checkout.
 */
export function formatLocalPriceEstimate(
  profile: CountryPaymentProfile,
  eurAmount: number = PULAAR_MONTHLY_EUR
): {
  isEur: boolean;
  currencyCode: string;
  formattedLocal: string;
  formattedEur: string;
} {
  const formattedEur = `${eurAmount.toFixed(2).replace('.', ',')} €`;
  if (profile.currencyCode === 'EUR') {
    return {
      isEur: true,
      currencyCode: 'EUR',
      formattedLocal: formattedEur,
      formattedEur,
    };
  }

  const raw = eurAmount * profile.indicativeRatePerEur;
  let formattedNumber: string;
  if (profile.decimals === 0) {
    // Round to nearest 50 for large zero-decimal African currencies (XOF, XAF, GNF, NGN, TZS) or nearest 5 for MRU/KES
    const step = raw >= 1000 ? 50 : 5;
    const rounded = Math.round(raw / step) * step;
    formattedNumber = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  } else {
    formattedNumber = raw.toFixed(2).replace('.', ',');
  }

  const symbolBefore = profile.currencySymbol === '$' || profile.currencySymbol === '£' || profile.currencySymbol === '₦' || profile.currencySymbol === 'CA$';
  const formattedLocal = symbolBefore
    ? `${profile.currencySymbol}${formattedNumber}`
    : `${formattedNumber} ${profile.currencySymbol}`;

  return {
    isEur: false,
    currencyCode: profile.currencyCode,
    formattedLocal,
    formattedEur,
  };
}

/**
 * Detects whether the app is running inside a packaged Android (Google Play) app,
 * iOS (App Store) app, or standard Web browser, so Store Billing rules are strictly respected.
 */
export function detectBillingPlatform(): BillingPlatform {
  if (typeof window === 'undefined') return 'web';
  const w = window as unknown as {
    Capacitor?: { getPlatform?: () => string };
    webkit?: { messageHandlers?: { storeKit?: unknown } };
    AndroidBillingBridge?: unknown;
    getDigitalGoodsService?: (serviceProvider: string) => Promise<unknown>;
  };
  const capPlatform = w.Capacitor?.getPlatform?.();
  let isTwa = false;
  try {
    const ref = typeof document !== 'undefined' ? document.referrer || '' : '';
    if (ref.startsWith('android-app://')) {
      sessionStorage.setItem('pulaar_android_twa', '1');
      isTwa = true;
    } else if (sessionStorage.getItem('pulaar_android_twa') === '1') {
      isTwa = true;
    }
  } catch {
    // Ignore storage restriction
  }
  const hasDigitalGoodsApi =
    typeof w.getDigitalGoodsService === 'function' &&
    /android/i.test(window.navigator.userAgent || '');

  if (capPlatform === 'android' || Boolean(w.AndroidBillingBridge) || isTwa || hasDigitalGoodsApi) {
    return 'android_app';
  }
  if (capPlatform === 'ios' || Boolean(w.webkit?.messageHandlers?.storeKit)) {
    return 'ios_app';
  }
  return 'web';
}

/**
 * Best-effort browser fallback for country detection when CDN geo headers are absent.
 */
export function inferBrowserCountryCode(): string {
  if (typeof window === 'undefined') return 'FR';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const tzMap: Record<string, string> = {
      'Africa/Dakar': 'SN',
      'Africa/Nouakchott': 'MR',
      'Africa/Bamako': 'ML',
      'Africa/Conakry': 'GN',
      'Africa/Abidjan': 'CI',
      'Africa/Ouagadougou': 'BF',
      'Africa/Niamey': 'NE',
      'Africa/Douala': 'CM',
      'Africa/Ndjamena': 'TD',
      'Africa/Porto-Novo': 'BJ',
      'Africa/Lome': 'TG',
      'Africa/Lagos': 'NG',
      'Africa/Nairobi': 'KE',
      'Africa/Dar_es_Salaam': 'TZ',
      'Africa/Kinshasa': 'CD',
      'Africa/Lubumbashi': 'CD',
      'Africa/Casablanca': 'MA',
      'Europe/Paris': 'FR',
      'Europe/Brussels': 'BE',
      'Europe/Zurich': 'CH',
      'Europe/London': 'GB',
      'America/Toronto': 'CA',
      'America/Montreal': 'CA',
      'America/New_York': 'US',
      'America/Chicago': 'US',
      'America/Los_Angeles': 'US',
    };
    if (tz && tzMap[tz]) return tzMap[tz];

    const locale = navigator.language || '';
    const region = locale.split('-')[1]?.toUpperCase();
    if (region && COUNTRY_PAYMENT_PROFILES.some((c) => c.code === region)) {
      return region;
    }
  } catch {
    // Fallback to FR
  }
  return 'FR';
}

export function isAfricanCountryProfile(profile: CountryPaymentProfile): boolean {
  return profile.regionFr.toLowerCase().includes('afrique');
}

