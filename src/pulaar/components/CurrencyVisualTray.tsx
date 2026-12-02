// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { numberToFrench, numberToPulaar } from '../lib/pulaarNumbers';
import { SpeakButton } from './VoiceControls';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { UILanguage } from '../types/pulaar';

export type VisualMoneyCurrency = 'XOF' | 'GNF' | 'EUR' | 'USD' | 'NGN';

export interface MoneyDenomination {
  id: string;
  currency: VisualMoneyCurrency;
  isoDisplay: string;
  value: number;
  kind: 'bill' | 'coin';
  shortLabel: string;
  unitLabel: string;
  /** Desaturated, refined sovereign banknote palette (zero childish tones) */
  baseDark: string;
  baseMid: string;
  accentGold: string;
  inkLight: string;
  bimetallicRing?: string;
}

export const VISUAL_CURRENCY_META: Record<
  VisualMoneyCurrency,
  { iso: string; symbol: string; nameFr: string; shortFr: string }
> = {
  XOF: { iso: 'XOF / XAF', symbol: 'FCFA', nameFr: 'Franc CFA (XOF / XAF)', shortFr: 'FCFA' },
  GNF: { iso: 'GNF', symbol: 'GNF', nameFr: 'Franc Guinéen (GNF)', shortFr: 'GNF' },
  EUR: { iso: 'EUR', symbol: '€', nameFr: 'Euro (EUR €)', shortFr: 'Euro €' },
  USD: { iso: 'USD', symbol: '$', nameFr: 'Dollar américain (USD $)', shortFr: 'Dollar $' },
  NGN: { iso: 'NGN', symbol: '₦', nameFr: 'Naira nigérian (NGN ₦)', shortFr: 'Naira ₦' },
};

export const CURRENCY_DENOMINATIONS: Record<VisualMoneyCurrency, MoneyDenomination[]> = {
  XOF: [
    {
      id: 'xof-10000',
      currency: 'XOF',
      isoDisplay: 'XOF · XAF',
      value: 10000,
      kind: 'bill',
      shortLabel: '10 000',
      unitLabel: 'FCFA',
      baseDark: '#591B2C',
      baseMid: '#7F2E43',
      accentGold: '#E6C77A',
      inkLight: '#FBF6EB',
    },
    {
      id: 'xof-5000',
      currency: 'XOF',
      isoDisplay: 'XOF · XAF',
      value: 5000,
      kind: 'bill',
      shortLabel: '5 000',
      unitLabel: 'FCFA',
      baseDark: '#0C3B2B',
      baseMid: '#1C5E46',
      accentGold: '#E6C77A',
      inkLight: '#F7FBF8',
    },
    {
      id: 'xof-2000',
      currency: 'XOF',
      isoDisplay: 'XOF · XAF',
      value: 2000,
      kind: 'bill',
      shortLabel: '2 000',
      unitLabel: 'FCFA',
      baseDark: '#173759',
      baseMid: '#285685',
      accentGold: '#E5CA84',
      inkLight: '#F4F8FC',
    },
    {
      id: 'xof-1000',
      currency: 'XOF',
      isoDisplay: 'XOF · XAF',
      value: 1000,
      kind: 'bill',
      shortLabel: '1 000',
      unitLabel: 'FCFA',
      baseDark: '#6B361B',
      baseMid: '#96512D',
      accentGold: '#EED28E',
      inkLight: '#FCF7EE',
    },
    {
      id: 'xof-500-bill',
      currency: 'XOF',
      isoDisplay: 'XOF · XAF',
      value: 500,
      kind: 'bill',
      shortLabel: '500',
      unitLabel: 'FCFA',
      baseDark: '#4D3D1C',
      baseMid: '#745E2E',
      accentGold: '#F0D796',
      inkLight: '#FCF9F0',
    },
    {
      id: 'xof-500-coin',
      currency: 'XOF',
      isoDisplay: 'FCFA',
      value: 500,
      kind: 'coin',
      shortLabel: '500',
      unitLabel: 'F',
      baseDark: '#B8923A',
      baseMid: '#D9DFE4',
      accentGold: '#745716',
      inkLight: '#1E293B',
      bimetallicRing: '#C59E45',
    },
    {
      id: 'xof-250-coin',
      currency: 'XOF',
      isoDisplay: 'FCFA',
      value: 250,
      kind: 'coin',
      shortLabel: '250',
      unitLabel: 'F',
      baseDark: '#94A3B8',
      baseMid: '#DCE3EA',
      accentGold: '#475569',
      inkLight: '#0F172A',
    },
    {
      id: 'xof-200-coin',
      currency: 'XOF',
      isoDisplay: 'FCFA',
      value: 200,
      kind: 'coin',
      shortLabel: '200',
      unitLabel: 'F',
      baseDark: '#B6C2CE',
      baseMid: '#D8B35A',
      accentGold: '#785819',
      inkLight: '#241906',
      bimetallicRing: '#BCC7D2',
    },
    {
      id: 'xof-100-coin',
      currency: 'XOF',
      isoDisplay: 'FCFA',
      value: 100,
      kind: 'coin',
      shortLabel: '100',
      unitLabel: 'F',
      baseDark: '#9EAAB6',
      baseMid: '#E2E8EE',
      accentGold: '#475569',
      inkLight: '#0F172A',
    },
    {
      id: 'xof-50-coin',
      currency: 'XOF',
      isoDisplay: 'FCFA',
      value: 50,
      kind: 'coin',
      shortLabel: '50',
      unitLabel: 'F',
      baseDark: '#95A2AE',
      baseMid: '#D6DEE6',
      accentGold: '#475569',
      inkLight: '#0F172A',
    },
    {
      id: 'xof-25-coin',
      currency: 'XOF',
      isoDisplay: 'FCFA',
      value: 25,
      kind: 'coin',
      shortLabel: '25',
      unitLabel: 'F',
      baseDark: '#9F7438',
      baseMid: '#CFA76A',
      accentGold: '#5E3F14',
      inkLight: '#231405',
    },
  ],
  GNF: [
    {
      id: 'gnf-20000',
      currency: 'GNF',
      isoDisplay: 'GNF',
      value: 20000,
      kind: 'bill',
      shortLabel: '20 000',
      unitLabel: 'GNF',
      baseDark: '#123F54',
      baseMid: '#216582',
      accentGold: '#E8CC82',
      inkLight: '#F4FAFC',
    },
    {
      id: 'gnf-10000',
      currency: 'GNF',
      isoDisplay: 'GNF',
      value: 10000,
      kind: 'bill',
      shortLabel: '10 000',
      unitLabel: 'GNF',
      baseDark: '#5E1E34',
      baseMid: '#85314E',
      accentGold: '#EBD08A',
      inkLight: '#FDF6F8',
    },
    {
      id: 'gnf-5000',
      currency: 'GNF',
      isoDisplay: 'GNF',
      value: 5000,
      kind: 'bill',
      shortLabel: '5 000',
      unitLabel: 'GNF',
      baseDark: '#3B234F',
      baseMid: '#5D3C7A',
      accentGold: '#E8CD89',
      inkLight: '#FAF7FC',
    },
    {
      id: 'gnf-2000',
      currency: 'GNF',
      isoDisplay: 'GNF',
      value: 2000,
      kind: 'bill',
      shortLabel: '2 000',
      unitLabel: 'GNF',
      baseDark: '#13422D',
      baseMid: '#246B4C',
      accentGold: '#E6CA82',
      inkLight: '#F4FBF7',
    },
    {
      id: 'gnf-1000',
      currency: 'GNF',
      isoDisplay: 'GNF',
      value: 1000,
      kind: 'bill',
      shortLabel: '1 000',
      unitLabel: 'GNF',
      baseDark: '#63381B',
      baseMid: '#8C542D',
      accentGold: '#EED492',
      inkLight: '#FCF8F2',
    },
    {
      id: 'gnf-500',
      currency: 'GNF',
      isoDisplay: 'GNF',
      value: 500,
      kind: 'bill',
      shortLabel: '500',
      unitLabel: 'GNF',
      baseDark: '#364A2B',
      baseMid: '#536E44',
      accentGold: '#E6CF8C',
      inkLight: '#F7FAF4',
    },
  ],
  EUR: [
    {
      id: 'eur-50',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 50,
      kind: 'bill',
      shortLabel: '50',
      unitLabel: '€',
      baseDark: '#7A421E',
      baseMid: '#A65F32',
      accentGold: '#F0D598',
      inkLight: '#FDF8F0',
    },
    {
      id: 'eur-20',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 20,
      kind: 'bill',
      shortLabel: '20',
      unitLabel: '€',
      baseDark: '#1A426E',
      baseMid: '#2D649C',
      accentGold: '#E0ECFA',
      inkLight: '#F5F9FE',
    },
    {
      id: 'eur-10',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 10,
      kind: 'bill',
      shortLabel: '10',
      unitLabel: '€',
      baseDark: '#6E262E',
      baseMid: '#993D47',
      accentGold: '#F4D4D7',
      inkLight: '#FDF6F7',
    },
    {
      id: 'eur-5',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 5,
      kind: 'bill',
      shortLabel: '5',
      unitLabel: '€',
      baseDark: '#394D49',
      baseMid: '#57706B',
      accentGold: '#DCEAE6',
      inkLight: '#F6FAF9',
    },
    {
      id: 'eur-2-coin',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 2,
      kind: 'coin',
      shortLabel: '2',
      unitLabel: '€',
      baseDark: '#B8C4CF',
      baseMid: '#D8B256',
      accentGold: '#6D5013',
      inkLight: '#241A05',
      bimetallicRing: '#BCC8D4',
    },
    {
      id: 'eur-1-coin',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 1,
      kind: 'coin',
      shortLabel: '1',
      unitLabel: '€',
      baseDark: '#CFA54A',
      baseMid: '#DDE4EA',
      accentGold: '#6F5216',
      inkLight: '#0F172A',
      bimetallicRing: '#CFA54A',
    },
    {
      id: 'eur-050-coin',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 0.5,
      kind: 'coin',
      shortLabel: '50',
      unitLabel: 'c',
      baseDark: '#B89036',
      baseMid: '#E2C06B',
      accentGold: '#6B4E10',
      inkLight: '#261A04',
    },
    {
      id: 'eur-020-coin',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 0.2,
      kind: 'coin',
      shortLabel: '20',
      unitLabel: 'c',
      baseDark: '#B48C34',
      baseMid: '#DFBC65',
      accentGold: '#6B4E10',
      inkLight: '#261A04',
    },
    {
      id: 'eur-010-coin',
      currency: 'EUR',
      isoDisplay: 'EUR',
      value: 0.1,
      kind: 'coin',
      shortLabel: '10',
      unitLabel: 'c',
      baseDark: '#AE8630',
      baseMid: '#D9B55E',
      accentGold: '#6B4E10',
      inkLight: '#261A04',
    },
  ],
  USD: [
    {
      id: 'usd-50',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 50,
      kind: 'bill',
      shortLabel: '50',
      unitLabel: '$',
      baseDark: '#233B30',
      baseMid: '#3C5E4E',
      accentGold: '#E6CF95',
      inkLight: '#F4F9F6',
    },
    {
      id: 'usd-20',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 20,
      kind: 'bill',
      shortLabel: '20',
      unitLabel: '$',
      baseDark: '#1E4031',
      baseMid: '#34634E',
      accentGold: '#E4CE93',
      inkLight: '#F3FAF6',
    },
    {
      id: 'usd-10',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 10,
      kind: 'bill',
      shortLabel: '10',
      unitLabel: '$',
      baseDark: '#32422E',
      baseMid: '#51664B',
      accentGold: '#EBD39A',
      inkLight: '#F7FAF5',
    },
    {
      id: 'usd-5',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 5,
      kind: 'bill',
      shortLabel: '5',
      unitLabel: '$',
      baseDark: '#29403B',
      baseMid: '#44635C',
      accentGold: '#E2D8B8',
      inkLight: '#F4FAF8',
    },
    {
      id: 'usd-1',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 1,
      kind: 'bill',
      shortLabel: '1',
      unitLabel: '$',
      baseDark: '#1E3A2C',
      baseMid: '#365B48',
      accentGold: '#DFD4B4',
      inkLight: '#F3F8F5',
    },
    {
      id: 'usd-025-coin',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 0.25,
      kind: 'coin',
      shortLabel: '25',
      unitLabel: '¢',
      baseDark: '#9CA8B4',
      baseMid: '#DFE5EC',
      accentGold: '#475569',
      inkLight: '#0F172A',
    },
    {
      id: 'usd-010-coin',
      currency: 'USD',
      isoDisplay: 'USD',
      value: 0.1,
      kind: 'coin',
      shortLabel: '10',
      unitLabel: '¢',
      baseDark: '#A0ACB8',
      baseMid: '#E4E9EF',
      accentGold: '#475569',
      inkLight: '#0F172A',
    },
  ],
  NGN: [
    {
      id: 'ngn-1000',
      currency: 'NGN',
      isoDisplay: 'NGN',
      value: 1000,
      kind: 'bill',
      shortLabel: '1 000',
      unitLabel: '₦',
      baseDark: '#593C21',
      baseMid: '#825B37',
      accentGold: '#EBD28F',
      inkLight: '#FCF8F0',
    },
    {
      id: 'ngn-500',
      currency: 'NGN',
      isoDisplay: 'NGN',
      value: 500,
      kind: 'bill',
      shortLabel: '500',
      unitLabel: '₦',
      baseDark: '#1B3E59',
      baseMid: '#2D6085',
      accentGold: '#E6CD87',
      inkLight: '#F3F9FD',
    },
    {
      id: 'ngn-200',
      currency: 'NGN',
      isoDisplay: 'NGN',
      value: 200,
      kind: 'bill',
      shortLabel: '200',
      unitLabel: '₦',
      baseDark: '#164632',
      baseMid: '#286E50',
      accentGold: '#E8CE88',
      inkLight: '#F4FBF7',
    },
    {
      id: 'ngn-100',
      currency: 'NGN',
      isoDisplay: 'NGN',
      value: 100,
      kind: 'bill',
      shortLabel: '100',
      unitLabel: '₦',
      baseDark: '#5B253A',
      baseMid: '#823956',
      accentGold: '#ECD28E',
      inkLight: '#FCF5F8',
    },
    {
      id: 'ngn-50',
      currency: 'NGN',
      isoDisplay: 'NGN',
      value: 50,
      kind: 'bill',
      shortLabel: '50',
      unitLabel: '₦',
      baseDark: '#234461',
      baseMid: '#3B6A91',
      accentGold: '#E4CE8C',
      inkLight: '#F4F9FD',
    },
    {
      id: 'ngn-20',
      currency: 'NGN',
      isoDisplay: 'NGN',
      value: 20,
      kind: 'bill',
      shortLabel: '20',
      unitLabel: '₦',
      baseDark: '#1C4B36',
      baseMid: '#317356',
      accentGold: '#E6CE88',
      inkLight: '#F4FBF7',
    },
  ],
};

export function mapCurrencyCodeToVisual(code: string): VisualMoneyCurrency {
  if (code === 'EUR') return 'EUR';
  if (code === 'GNF') return 'GNF';
  if (code === 'USD') return 'USD';
  if (code === 'NGN') return 'NGN';
  return 'XOF';
}

const SOVEREIGN_BILL_PALETTES: Array<{ baseDark: string; baseMid: string; accentGold: string }> = [
  { baseDark: '#591B2C', baseMid: '#7F2E43', accentGold: '#E6C77A' },
  { baseDark: '#0C3B2B', baseMid: '#1C5E46', accentGold: '#E6C77A' },
  { baseDark: '#173759', baseMid: '#285685', accentGold: '#E5CA84' },
  { baseDark: '#6B361B', baseMid: '#96512D', accentGold: '#EED28E' },
  { baseDark: '#3A2E52', baseMid: '#564578', accentGold: '#E5CA84' },
  { baseDark: '#4D3D1C', baseMid: '#745E2E', accentGold: '#F0D796' },
];

/**
 * Generates authentic sovereign banknote & coin denominations for ANY of the 195 countries' currencies,
 * automatically matching real-world denomination scales (e.g., JPY/KRW/GNF/VND vs XOF/KES vs EUR/USD/GBP/CHF/MAD).
 */
export function getDenominationsForAnyCurrency(
  code: string,
  symbol: string,
  perEuro = 1
): MoneyDenomination[] {
  const upper = (code || 'XOF').toUpperCase();
  if (upper === 'XOF' || upper === 'XAF') return CURRENCY_DENOMINATIONS.XOF;
  if (upper === 'GNF') return CURRENCY_DENOMINATIONS.GNF;
  if (upper === 'EUR') return CURRENCY_DENOMINATIONS.EUR;
  if (upper === 'USD') return CURRENCY_DENOMINATIONS.USD;
  if (upper === 'NGN') return CURRENCY_DENOMINATIONS.NGN;

  const unitLabel = (symbol || upper).slice(0, 6);
  let billValues: number[];
  let coinValues: number[];

  if (perEuro >= 2500) {
    // High-denomination currencies (e.g. GNF, VND, IDR, COP, UZS, LAK, MGA, SLL, IRR)
    billValues = [100000, 50000, 20000, 10000, 5000, 1000];
    coinValues = [500, 200, 100];
  } else if (perEuro >= 250) {
    // Mid-high currencies (e.g. XOF, CDF, RWF, KMF, TZS, UGX, CLP, KRW, HUF, KZT)
    billValues = [10000, 5000, 2000, 1000, 500];
    coinValues = [200, 100, 50, 25, 10];
  } else if (perEuro >= 40) {
    // Regional currencies (e.g. JPY, INR, KES, PKR, RUB, DZD, EGP, GMD, MRU, PHP, THB, MXN)
    billValues = [5000, 2000, 1000, 500, 200, 100];
    coinValues = [50, 20, 10, 5, 1];
  } else if (perEuro >= 4) {
    // Standard currencies (e.g. MAD, ZAR, BRL, CNY, TRY, SAR, AED, GHS, PLN, SEK, NOK, DKK, HKD)
    billValues = [500, 200, 100, 50, 20, 10];
    coinValues = [5, 2, 1, 0.5];
  } else {
    // High-unit currencies (e.g. EUR, USD, GBP, CHF, CAD, AUD, NZD, SGD, TND, JOD, KWD, BHD, OMR)
    billValues = [100, 50, 20, 10, 5];
    coinValues = [2, 1, 0.5, 0.2, 0.1, 0.05];
  }

  const bills: MoneyDenomination[] = billValues.map((val, idx) => {
    const pal = SOVEREIGN_BILL_PALETTES[idx % SOVEREIGN_BILL_PALETTES.length];
    return {
      id: `${upper.toLowerCase()}-bill-${val}`,
      currency: 'USD',
      isoDisplay: upper,
      value: val,
      kind: 'bill',
      shortLabel: val.toLocaleString('fr-FR'),
      unitLabel,
      baseDark: pal.baseDark,
      baseMid: pal.baseMid,
      accentGold: pal.accentGold,
      inkLight: '#FAF6EB',
    };
  });

  const coins: MoneyDenomination[] = coinValues.map((val, idx) => ({
    id: `${upper.toLowerCase()}-coin-${val}`,
    currency: 'USD',
    isoDisplay: upper,
    value: val,
    kind: 'coin',
    shortLabel: val < 1 ? `${Math.round(val * 100)}c` : val.toLocaleString('fr-FR'),
    unitLabel: val < 1 ? '' : unitLabel,
    baseDark: idx % 2 === 0 ? '#B8923A' : '#8A98A6',
    baseMid: idx % 2 === 0 ? '#DFC16E' : '#DCE3EA',
    accentGold: '#5C4412',
    inkLight: '#1E293B',
    bimetallicRing: idx === 0 ? '#C59E45' : undefined,
  }));

  return [...bills, ...coins];
}

export function computeChangeBreakdownForPool(
  amount: number,
  pool: MoneyDenomination[]
): Array<{ denom: MoneyDenomination; count: number }> {
  if (!Number.isFinite(amount) || amount <= 0) return [];
  const filtered = pool.filter((d) => d.id !== 'xof-500-bill');
  const sorted = [...filtered].sort((a, b) => b.value - a.value);
  let remaining = Math.round(amount * 100);
  const result: Array<{ denom: MoneyDenomination; count: number }> = [];

  for (const denom of sorted) {
    const unitCents = Math.round(denom.value * 100);
    if (unitCents <= 0) continue;
    const count = Math.floor(remaining / unitCents);
    if (count > 0) {
      result.push({ denom, count });
      remaining -= count * unitCents;
    }
  }
  return result;
}

export function computeChangeBreakdown(
  amount: number,
  currency: VisualMoneyCurrency
): Array<{ denom: MoneyDenomination; count: number }> {
  return computeChangeBreakdownForPool(amount, CURRENCY_DENOMINATIONS[currency]);
}

export function formatSpokenAmount(
  amount: number,
  currency: VisualMoneyCurrency,
  customCurrency?: { code: string; nameFr: string; symbol: string }
): {
  pulaarText: string;
  frenchText: string;
} {
  const whole = Math.floor(Math.abs(amount));
  const cents = Math.round((Math.abs(amount) - whole) * 100);
  const meta = VISUAL_CURRENCY_META[currency];

  const isCustom =
    Boolean(customCurrency) &&
    !['XOF', 'XAF', 'GNF', 'EUR', 'USD', 'NGN'].includes((customCurrency?.code || '').toUpperCase());

  const unitFr = isCustom && customCurrency
    ? customCurrency.nameFr
    : currency === 'EUR'
    ? whole > 1 ? 'euros' : 'euro'
    : currency === 'USD'
    ? whole > 1 ? 'dollars' : 'dollar'
    : currency === 'GNF'
    ? 'francs guinéens'
    : currency === 'NGN'
    ? 'nairas'
    : 'francs CFA';

  const unitFf = isCustom && customCurrency
    ? customCurrency.nameFr
    : currency === 'EUR'
    ? 'Oroo'
    : currency === 'USD'
    ? 'Dolaar'
    : currency === 'GNF'
    ? 'Faraŋ Gine'
    : currency === 'NGN'
    ? 'Nayraa'
    : 'Faraŋ CFA';

  const wholePulaar = numberToPulaar(whole);
  const wholeFrench = numberToFrench(whole);

  if (cents > 0 && (isCustom || currency === 'EUR' || currency === 'USD')) {
    const subFr = currency === 'USD' ? 'cents' : 'centimes';
    return {
      pulaarText: `${wholePulaar} ${unitFf} e ${numberToPulaar(cents)}`,
      frenchText: `${wholeFrench} ${unitFr} et ${numberToFrench(cents)} ${subFr}`,
    };
  }

  return {
    pulaarText: `${wholePulaar} ${unitFf}`,
    frenchText: `${wholeFrench} ${unitFr} (${customCurrency?.code || meta.iso})`,
  };
}

/**
 * Refined, mature, sovereign financial banknote & coin SVG cards.
 * Designed in deep muted currency palettes, hairline guilloché frames & brushed gold accents.
 */
export const MoneyPieceSvg: React.FC<{
  denom: MoneyDenomination;
  size?: 'sm' | 'md';
}> = ({ denom, size = 'md' }) => {
  if (denom.kind === 'coin') {
    const dim = size === 'sm' ? 'w-11 h-11' : 'w-14 h-14';
    return (
      <svg viewBox="0 0 80 80" className={`${dim} shrink-0`} aria-hidden="true">
        <defs>
          <radialGradient id={`coin-fin-${denom.id}`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <stop offset="60%" stopColor={denom.baseMid} />
            <stop offset="100%" stopColor={denom.baseDark} />
          </radialGradient>
        </defs>
        <circle
          cx="40"
          cy="40"
          r="37"
          fill={denom.bimetallicRing || denom.baseDark}
          stroke={denom.accentGold}
          strokeWidth="2"
        />
        <circle
          cx="40"
          cy="40"
          r={denom.bimetallicRing ? '25.5' : '32'}
          fill={`url(#coin-fin-${denom.id})`}
          stroke={denom.accentGold}
          strokeWidth="1.2"
        />
        <circle
          cx="40"
          cy="40"
          r="29"
          fill="none"
          stroke={denom.accentGold}
          strokeWidth="0.7"
          strokeDasharray="2 2.5"
          opacity="0.55"
        />
        <text
          x="40"
          y="39"
          textAnchor="middle"
          dominantBaseline="central"
          fill={denom.inkLight}
          fontSize={denom.shortLabel.length >= 3 ? '16' : '20'}
          fontWeight="700"
          fontFamily="Georgia, serif"
        >
          {denom.shortLabel}
        </text>
        <text
          x="40"
          y="56"
          textAnchor="middle"
          fill={denom.inkLight}
          fontSize="9.5"
          fontWeight="700"
          opacity="0.78"
          fontFamily="system-ui, sans-serif"
        >
          {denom.unitLabel}
        </text>
      </svg>
    );
  }

  const billClass = size === 'sm' ? 'w-[104px] h-[52px]' : 'w-[132px] h-[66px]';
  return (
    <svg viewBox="0 0 180 88" className={`${billClass} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id={`bill-fin-${denom.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={denom.baseDark} />
          <stop offset="52%" stopColor={denom.baseMid} />
          <stop offset="100%" stopColor={denom.baseDark} />
        </linearGradient>
      </defs>
      {/* Sovereign financial card base */}
      <rect
        x="1.5"
        y="1.5"
        width="177"
        height="85"
        rx="6"
        fill={`url(#bill-fin-${denom.id})`}
        stroke={denom.accentGold}
        strokeWidth="1.4"
      />
      {/* Double engraved hairline border */}
      <rect
        x="6"
        y="6"
        width="168"
        height="76"
        rx="3.5"
        fill="none"
        stroke={denom.accentGold}
        strokeWidth="0.8"
        opacity="0.65"
      />
      {/* Subtle vertical security foil thread */}
      <rect x="136" y="6.5" width="4.5" height="75" fill={denom.accentGold} opacity="0.22" />
      <line x1="143" y1="6.5" x2="143" y2="81.5" stroke={denom.accentGold} strokeWidth="0.6" opacity="0.4" />
      {/* Subtle geometric guilloché watermark oval */}
      <ellipse
        cx="90"
        cy="44"
        rx="36"
        ry="24"
        fill="#000000"
        fillOpacity="0.14"
        stroke={denom.accentGold}
        strokeWidth="0.85"
        opacity="0.72"
      />
      {/* Top-left official ISO currency tag */}
      <text
        x="13"
        y="20"
        fill={denom.accentGold}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1"
        fontFamily="system-ui, sans-serif"
      >
        {denom.isoDisplay}
      </text>
      {/* Bottom-right micro denomination */}
      <text
        x="167"
        y="74"
        textAnchor="end"
        fill={denom.accentGold}
        fontSize="8.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {denom.unitLabel}
      </text>
      {/* Central crisp serif-inspired numeral */}
      <text
        x="90"
        y="41"
        textAnchor="middle"
        dominantBaseline="central"
        fill={denom.inkLight}
        fontSize={denom.shortLabel.length >= 6 ? '18' : denom.shortLabel.length >= 5 ? '20' : '23'}
        fontWeight="700"
        fontFamily="Georgia, serif"
      >
        {denom.shortLabel}
      </text>
      <text
        x="90"
        y="60"
        textAnchor="middle"
        fill={denom.accentGold}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.1"
        fontFamily="system-ui, sans-serif"
      >
        {denom.unitLabel}
      </text>
    </svg>
  );
};

interface AmountPronunciationBarProps {
  amount: number;
  currency: VisualMoneyCurrency;
  customCurrency?: { code: string; nameFr: string; symbol: string };
  uiLanguage: UILanguage;
  billingToken?: string | null;
  darkSurface?: boolean;
}

export const AmountPronunciationBar: React.FC<AmountPronunciationBarProps> = ({
  amount,
  currency,
  customCurrency,
  uiLanguage,
  billingToken,
  darkSurface = false,
}) => {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const spoken = formatSpokenAmount(amount, currency, customCurrency);

  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 space-y-2 ${
        darkSurface
          ? 'bg-[#06261C]/80 border-[#D4B059]/35 text-[#FAF5EA]'
          : 'bg-[#FAF5EA] dark:bg-[#0D211A] border-[#E2D3B5] dark:border-[#244237] text-[#16231E] dark:text-[#F5EFE2]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 text-xs">
          <div>
            <span className={`font-semibold ${darkSurface ? 'text-[#E5C675]' : 'text-[#8C5B2B] dark:text-[#E5C675]'}`}>
              Pulaar :{' '}
            </span>
            <span className="font-medium">{spoken.pulaarText}</span>
          </div>
          <div className={darkSurface ? 'text-[#FAF5EA]/78' : 'text-[#44544D] dark:text-[#B4C8BF]'}>
            <span className="font-semibold">Français : </span>
            <span>{spoken.frenchText}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <SpeakButton
            text={spoken.pulaarText}
            uiLanguage={uiLanguage}
            textLanguage="ff"
            compact
            billingToken={billingToken}
          />
          <SpeechReaderBar
            id={`spoken-amount-${currency}-${amount}`}
            text={spoken.frenchText}
            language="fr"
            uiLanguage={uiLanguage}
            compact
            label="Français"
          />
        </div>
      </div>
    </div>
  );
};

interface InteractiveMoneyComposerProps {
  currency: VisualMoneyCurrency;
  selectedPieces: MoneyDenomination[];
  uiLanguage: UILanguage;
  billingToken?: string | null;
  onAddPiece: (denom: MoneyDenomination) => void;
  onRemoveLast: () => void;
  onClear: () => void;
  title?: string;
  subtitle?: string;
}

export const InteractiveMoneyComposer: React.FC<InteractiveMoneyComposerProps> = ({
  currency,
  selectedPieces,
  uiLanguage,
  billingToken,
  onAddPiece,
  onRemoveLast,
  onClear,
  title = 'Caisse visuelle — Composer la monnaie à rendre',
  subtitle = 'Sélectionnez les coupures et pièces officielles pour constituer le montant exact, ou saisissez la valeur directement.',
}) => {
  const denoms = CURRENCY_DENOMINATIONS[currency];
  const bills = denoms.filter((d) => d.kind === 'bill');
  const coins = denoms.filter((d) => d.kind === 'coin');

  const totalValue = Math.round(selectedPieces.reduce((sum, p) => sum + p.value, 0) * 100) / 100;
  const meta = VISUAL_CURRENCY_META[currency];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#0B1C16] border border-[#D9CEB8] dark:border-[#213B31] p-4 sm:p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE5D1] dark:border-[#1B3128] pb-3">
        <div>
          <h3 className="font-display text-base sm:text-lg font-semibold text-[#0D3B2E] dark:text-[#F5EFE2]">
            {title}
          </h3>
          <p className="text-xs text-[#53635C] dark:text-[#9DB2A8]">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-xl bg-[#06261C] text-[#EED285] text-xs font-bold tabular-nums border border-[#D4B059]/45">
            Montant composé : {totalValue.toLocaleString('fr-FR')} {meta.symbol}
          </div>
          {selectedPieces.length > 0 && (
            <>
              <button
                type="button"
                onClick={onRemoveLast}
                title="Retirer la dernière coupure"
                className="p-2 rounded-xl border border-[#D9CEB8] dark:border-[#244237] text-[#3D4C46] dark:text-[#B4C8BF] hover:border-[#C5983D]"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClear}
                title="Réinitialiser la sélection"
                className="p-2 rounded-xl border border-[#D9CEB8] dark:border-[#244237] text-[#3D4C46] dark:text-[#B4C8BF] hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Banknotes Grid */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8C5B2B] dark:text-[#E5C675]">
          Billets · {meta.nameFr}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {bills.map((denom) => (
            <button
              key={denom.id}
              type="button"
              onClick={() => onAddPiece(denom)}
              aria-label={`Ajouter un billet de ${denom.shortLabel} ${denom.unitLabel}`}
              className="rounded-lg p-0.5 hover:-translate-y-0.5 active:scale-[0.98] transition-transform focus:outline-none focus:ring-2 focus:ring-[#D4B059]"
            >
              <MoneyPieceSvg denom={denom} />
            </button>
          ))}
        </div>
      </div>

      {/* Coins Row */}
      {coins.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8C5B2B] dark:text-[#E5C675]">
            Pièces · {meta.iso}
          </div>
          <div className="flex flex-wrap gap-2.5 items-center">
            {coins.map((denom) => (
              <button
                key={denom.id}
                type="button"
                onClick={() => onAddPiece(denom)}
                aria-label={`Ajouter une pièce de ${denom.shortLabel} ${denom.unitLabel}`}
                className="rounded-full p-0.5 hover:-translate-y-0.5 active:scale-[0.98] transition-transform focus:outline-none focus:ring-2 focus:ring-[#D4B059]"
              >
                <MoneyPieceSvg denom={denom} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Counter Tray + Pulaar/French Audio Pronunciation */}
      {selectedPieces.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-3 space-y-2">
            <div className="text-[11px] font-semibold text-[#0D3B2E] dark:text-[#E5C675]">
              Coupures sélectionnées ({selectedPieces.length}) :
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {selectedPieces.map((piece, idx) => (
                <div key={`${piece.id}-${idx}`} className="inline-flex items-center">
                  <MoneyPieceSvg denom={piece} size="sm" />
                </div>
              ))}
            </div>
          </div>

          <AmountPronunciationBar
            amount={totalValue}
            currency={currency}
            uiLanguage={uiLanguage}
            billingToken={billingToken}
          />
        </div>
      )}
    </div>
  );
};
