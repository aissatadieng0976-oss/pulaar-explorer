// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Coins,
  Globe,
  Mic,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CURRENCY_RATES_UPDATED_DATE, roundMoney } from '../data/quizAndMath';
import { MicRecorderButton, SpeakButton } from './VoiceControls';
import { speakWithGeminiCharon } from '../lib/charonTtsClient';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

export interface WorldCurrencyOption {
  code: string;
  nameFr: string;
  symbol: string;
  countriesLabel: string;
  perEuro: number;
  decimals: number;
}

interface VoiceCurrencyConverterProps {
  worldCurrencies: WorldCurrencyOption[];
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  convAmount: string;
  convFrom: string;
  convTo: string;
  onChangeAmount: (val: string) => void;
  onChangeFrom: (code: string) => void;
  onChangeTo: (code: string) => void;
  prominent?: boolean;
}

/** Natural language currency & country aliases for French, English & Pulaar spoken queries */
const CURRENCY_SPOKEN_ALIASES: Array<{ pattern: RegExp; code: string }> = [
  { pattern: /\b(francs?\s*cfa|f\s*cfa|fcfa|cfa|xof|s[ée]n[ée]gal|mali|c[ôo]te\s*d.?ivoire|burkina|niger|togo|b[ée]nin|guin[ée]e[\s-]*bissau)\b/i, code: 'XOF' },
  { pattern: /\b(xaf|cfa\s*centrale|cameroun|gabon|congo|tchad|centrafrique)\b/i, code: 'XAF' },
  { pattern: /\b(francs?\s*guin[ée]ens?|guin[ée]e|gnf)\b/i, code: 'GNF' },
  { pattern: /\b(euros?|eur|€)\b/i, code: 'EUR' },
  { pattern: /\b(dollars?\s*canadiens?|cad|canada)\b/i, code: 'CAD' },
  { pattern: /\b(dollars?\s*australiens?|aud|australie)\b/i, code: 'AUD' },
  { pattern: /\b(dollars?\s*(am[ée]ricains?|us)?|usd|\$)\b/i, code: 'USD' },
  { pattern: /\b(livres?\s*sterling|livres?\s*britanniques?|pounds?|gbp|£|royaume[\s-]*uni|angleterre)\b/i, code: 'GBP' },
  { pattern: /\b(francs?\s*suisses?|chf|suisse)\b/i, code: 'CHF' },
  { pattern: /\b(ouguiyas?|mru|mauritanie|muritani)\b/i, code: 'MRU' },
  { pattern: /\b(dalasis?|gmd|gambie)\b/i, code: 'GMD' },
  { pattern: /\b(dirhams?\s*(marocains?)?|mad|maroc)\b/i, code: 'MAD' },
  { pattern: /\b(dinars?\s*alg[ée]riens?|dzd|alg[ée]rie)\b/i, code: 'DZD' },
  { pattern: /\b(dinars?\s*tunisiens?|tnd|tunisie)\b/i, code: 'TND' },
  { pattern: /\b(livres?\s*[ée]gyptiennes?|egp|[ée]gypte)\b/i, code: 'EGP' },
  { pattern: /\b(nairas?|ngn|nig[ée]ria)\b/i, code: 'NGN' },
  { pattern: /\b(c[ée]dis?|ghs|ghana)\b/i, code: 'GHS' },
  { pattern: /\b(shillings?\s*(k[ée]nyans?)?|kes|kenya)\b/i, code: 'KES' },
  { pattern: /\b(rands?|zar|afrique\s*du\s*sud)\b/i, code: 'ZAR' },
  { pattern: /\b(birrs?|etb|[ée]thiopie)\b/i, code: 'ETB' },
  { pattern: /\b(francs?\s*rwandais|rwf|rwanda)\b/i, code: 'RWF' },
  { pattern: /\b(francs?\s*congolais|cdf|rdc)\b/i, code: 'CDF' },
  { pattern: /\b(ariarys?|mga|madagascar)\b/i, code: 'MGA' },
  { pattern: /\b(yens?|jpy|¥|japon)\b/i, code: 'JPY' },
  { pattern: /\b(yuans?|renminbi|cny|chine)\b/i, code: 'CNY' },
  { pattern: /\b(roupies?\s*(indiennes?)?|inr|inde)\b/i, code: 'INR' },
  { pattern: /\b(wons?|krw|cor[ée]e)\b/i, code: 'KRW' },
  { pattern: /\b(riyals?\s*(saoudiens?)?|sar|arabie)\b/i, code: 'SAR' },
  { pattern: /\b(dirhams?\s*[ée]miratis?|aed|[ée]mirats?|duba[ïi])\b/i, code: 'AED' },
  { pattern: /\b(livres?\s*turques?|try|turquie)\b/i, code: 'TRY' },
  { pattern: /\b(roubles?|rub|russie)\b/i, code: 'RUB' },
  { pattern: /\b(r[ée]als?|r[ée]ais|brl|br[ée]sil)\b/i, code: 'BRL' },
  { pattern: /\b(pesos?\s*(mexicains?)?|mxn|mexique)\b/i, code: 'MXN' },
  { pattern: /\b(bahts?|thb|tha[ïi]lande)\b/i, code: 'THB' },
];

/** Converts common French, English, and Pulaar spoken number words into a number */
function parseSpokenAmount(rawText: string): number | null {
  // 1. Prefer explicit digits (e.g., "10 000", "250,50", "100.5", "5000")
  const digitMatch = rawText.match(/\b(\d{1,3}(?:[\s\u00A0]\d{3})+|\d+(?:[.,]\d+)?)\b/);
  if (digitMatch) {
    const cleaned = digitMatch[1].replace(/[\s\u00A0]/g, '').replace(',', '.');
    const num = Number(cleaned);
    if (Number.isFinite(num) && num > 0) return num;
  }

  // 2. Fallback: French / English / Pulaar spoken number words
  const normalized = rawText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/-/g, ' ');

  const wordMap: Record<string, number> = {
    un: 1, une: 1, one: 1, gooto: 1,
    deux: 2, two: 2, didi: 2,
    trois: 3, three: 3, tati: 3,
    quatre: 4, four: 4, nayi: 4,
    cinq: 5, five: 5, joyi: 5,
    six: 6, jeegom: 6,
    sept: 7, seven: 7, jeedidi: 7,
    huit: 8, eight: 8, jeetati: 8,
    neuf: 9, nine: 9, jeenayi: 9,
    dix: 10, ten: 10, sappo: 10,
    onze: 11, eleven: 11,
    douze: 12, twelve: 12,
    treize: 13, quatorze: 14, quinze: 15, seize: 16,
    vingt: 20, twenty: 20, noogaas: 20,
    trente: 30, thirty: 30,
    quarante: 40, forty: 40,
    cinquante: 50, fifty: 50,
    soixante: 60, sixty: 60,
    septante: 70, seventy: 70,
    huitante: 80, eighty: 80,
    nonante: 90, ninety: 90,
  };

  // Handle French compounds like "quatre vingt dix" / "soixante dix"
  const tokens = normalized
    .replace(/\bquatre vingt dix\b/g, 'nonante')
    .replace(/\bquatre vingts?\b/g, 'huitante')
    .replace(/\bsoixante dix\b/g, 'septante')
    .split(/[^a-z]+/)
    .filter(Boolean);

  let total = 0;
  let current = 0;
  let foundAny = false;

  for (const tok of tokens) {
    if (tok === 'cent' || tok === 'cents' || tok === 'hundred' || tok === 'teemedere') {
      current = (current || 1) * 100;
      foundAny = true;
    } else if (tok === 'mille' || tok === 'milles' || tok === 'thousand' || tok === 'ujunere') {
      total += (current || 1) * 1000;
      current = 0;
      foundAny = true;
    } else if (tok === 'million' || tok === 'millions') {
      total += (current || 1) * 1_000_000;
      current = 0;
      foundAny = true;
    } else if (wordMap[tok] !== undefined) {
      current += wordMap[tok];
      foundAny = true;
    }
  }

  const result = total + current;
  return foundAny && result > 0 ? result : null;
}

/** Finds all mentioned currency codes in chronological order inside a spoken query */
function extractMentionedCurrencies(
  rawText: string,
  worldCurrencies: WorldCurrencyOption[]
): string[] {
  const hits: Array<{ index: number; code: string }> = [];

  for (const alias of CURRENCY_SPOKEN_ALIASES) {
    const m = rawText.match(alias.pattern);
    if (m && m.index !== undefined) {
      hits.push({ index: m.index, code: alias.code });
    }
  }

  // Also scan direct 3-letter ISO codes & country/currency names from the 195-country registry
  const upper = rawText.toUpperCase();
  const normText = rawText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  for (const cur of worldCurrencies) {
    const codeRe = new RegExp(`\\b${cur.code}\\b`);
    const cm = upper.match(codeRe);
    if (cm && cm.index !== undefined) {
      hits.push({ index: cm.index, code: cur.code });
      continue;
    }
    const cleanName = cur.nameFr
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .split('(')[0]
      .trim();
    if (cleanName.length >= 5) {
      const idx = normText.indexOf(cleanName);
      if (idx !== -1) {
        hits.push({ index: idx, code: cur.code });
      }
    }
  }

  hits.sort((a, b) => a.index - b.index);
  const orderedUnique: string[] = [];
  for (const h of hits) {
    if (!orderedUnique.includes(h.code)) {
      orderedUnique.push(h.code);
    }
  }
  return orderedUnique;
}

export const VoiceCurrencyConverter: React.FC<VoiceCurrencyConverterProps> = ({
  worldCurrencies,
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  convAmount,
  convFrom,
  convTo,
  onChangeAmount,
  onChangeFrom,
  onChangeTo,
  prominent = false,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const [filterQuery, setFilterQuery] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceStatusMsg, setVoiceStatusMsg] = useState('');
  const [voiceError, setVoiceError] = useState('');

  const filteredCurrencies = useMemo(() => {
    const q = filterQuery
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    if (!q) return worldCurrencies;
    return worldCurrencies.filter((c) => {
      const hay = `${c.code} ${c.nameFr} ${c.symbol} ${c.countriesLabel}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [filterQuery, worldCurrencies]);

  const fromCurrency = useMemo(
    () => worldCurrencies.find((c) => c.code === convFrom) || worldCurrencies[0],
    [worldCurrencies, convFrom]
  );
  const toCurrency = useMemo(
    () => worldCurrencies.find((c) => c.code === convTo) || worldCurrencies[1] || worldCurrencies[0],
    [worldCurrencies, convTo]
  );

  const numericAmount = useMemo(() => {
    const n = Number(convAmount);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }, [convAmount]);

  const convertedValue = useMemo(() => {
    if (!fromCurrency || !toCurrency) return 0;
    const inEur = numericAmount / fromCurrency.perEuro;
    return roundMoney(inEur * toCurrency.perEuro, toCurrency.decimals);
  }, [numericAmount, fromCurrency, toCurrency]);

  const unitRate = useMemo(() => {
    if (!fromCurrency || !toCurrency) return 0;
    const raw = toCurrency.perEuro / fromCurrency.perEuro;
    return raw >= 10 ? roundMoney(raw, 2) : roundMoney(raw, 4);
  }, [fromCurrency, toCurrency]);

  const inverseRate = useMemo(() => {
    if (!fromCurrency || !toCurrency) return 0;
    const raw = fromCurrency.perEuro / toCurrency.perEuro;
    return raw >= 10 ? roundMoney(raw, 2) : roundMoney(raw, 4);
  }, [fromCurrency, toCurrency]);

  const spokenSummaryFr = useMemo(() => {
    if (!fromCurrency || !toCurrency) return '';
    const srcStr = numericAmount.toLocaleString('fr-FR');
    const dstStr = convertedValue.toLocaleString('fr-FR');
    return `${srcStr} ${fromCurrency.nameFr} équivalent à environ ${dstStr} ${toCurrency.nameFr}.`;
  }, [numericAmount, convertedValue, fromCurrency, toCurrency]);

  const spokenSummaryFf = useMemo(() => {
    if (!fromCurrency || !toCurrency) return '';
    const srcStr = numericAmount.toLocaleString('fr-FR');
    const dstStr = convertedValue.toLocaleString('fr-FR');
    return `${srcStr} ${fromCurrency.nameFr} ko hedde ${dstStr} ${toCurrency.nameFr}.`;
  }, [numericAmount, convertedValue, fromCurrency, toCurrency]);

  const handleSwap = () => {
    onChangeFrom(convTo);
    onChangeTo(convFrom);
  };

  const handleVoiceTranscript = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setVoiceError('');
    setVoiceTranscript(clean);

    const parsedAmt = parseSpokenAmount(clean);
    const mentioned = extractMentionedCurrencies(clean, worldCurrencies);

    const nextAmount = parsedAmt ?? (numericAmount || 100);
    let nextFrom = convFrom;
    let nextTo = convTo;

    if (mentioned.length >= 2) {
      nextFrom = mentioned[0];
      nextTo = mentioned[1];
    } else if (mentioned.length === 1) {
      // If user said "100 euros" (single currency), convert from that currency to current target (or XOF/EUR)
      nextFrom = mentioned[0];
      if (nextFrom === nextTo) {
        nextTo = nextFrom === 'EUR' ? 'XOF' : 'EUR';
      }
    }

    onChangeAmount(String(nextAmount));
    onChangeFrom(nextFrom);
    onChangeTo(nextTo);

    const fromObj = worldCurrencies.find((c) => c.code === nextFrom) || fromCurrency;
    const toObj = worldCurrencies.find((c) => c.code === nextTo) || toCurrency;

    if (fromObj && toObj) {
      const resultVal = roundMoney((nextAmount / fromObj.perEuro) * toObj.perEuro, toObj.decimals);
      const resultLine = `${nextAmount.toLocaleString('fr-FR')} ${fromObj.symbol} = ${resultVal.toLocaleString('fr-FR')} ${toObj.symbol}`;
      setVoiceStatusMsg(resultLine);

      // Automatically speak conversion result with the exclusive Gemini male voice Charon
      const speechText = isFf
        ? `${nextAmount.toLocaleString('fr-FR')} ${fromObj.nameFr} ko hedde ${resultVal.toLocaleString('fr-FR')} ${toObj.nameFr}.`
        : `${nextAmount.toLocaleString('fr-FR')} ${fromObj.nameFr} équivalent à environ ${resultVal.toLocaleString('fr-FR')} ${toObj.nameFr}.`;

      void speakWithGeminiCharon(speechText, {
        textLanguage: isFf ? 'ff' : 'fr',
        variantId,
        billingToken,
      });
    }
  };

  return (
    <section
      aria-label="Convertisseur de monnaie écrit et vocal"
      className={`rounded-2xl bg-white dark:bg-[#0E201A] border ${
        prominent
          ? 'border-[#DFC996] dark:border-[#D4B059]/45 p-5 sm:p-7 shadow-sm'
          : 'border-[#E2D3B5] dark:border-[#1F352C] p-5'
      } space-y-5`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EFE5D1] dark:border-[#1F352C]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
              {isFf
                ? 'Wayloore Kaalis Winndande e Daande (195 Leyɗeele)'
                : isEn
                ? 'Written & Voice Currency Converter (195 Countries)'
                : 'Convertisseur de Monnaie Écrit & Vocal (195 pays)'}
            </h2>
          </div>
          <p className="text-xs text-[#53635C] dark:text-[#9DB2A8]">
            {isFf
              ? 'Winndu limoore maa walla haal e mikoro (yeru : « 100 euros en francs CFA ») · Jaabawol e daande gorko Charon.'
              : 'Tapez un montant ou dictez au micro (ex. « 100 euros en francs CFA », « 50 dollars en dirhams ») · Réponse instantanée écrite et lue par la voix Charon.'}
          </p>
        </div>
        <span className="text-[11px] font-medium text-[#53635C] dark:text-[#9DB2A8] tabular-nums">
          {worldCurrencies.length} devises · {CURRENCY_RATES_UPDATED_DATE}
        </span>
      </div>

      {/* VOICE CONVERSION BAR (Direct Mic + Instant Charon Speech Answer) */}
      <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/50 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
              <Mic className="w-4 h-4 shrink-0" />
              <span>
                {isFf
                  ? 'Waylugol Kaalis e Daande (Mikoro)'
                  : isEn
                  ? 'Voice Currency Conversion'
                  : 'Conversion vocale directe (parlez au micro)'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/85 leading-relaxed">
              {isFf
                ? 'Dobo mikoro, haal : « 100 euros en francs CFA » walla « 25000 francs guinéens en euros ».'
                : 'Appuyez sur le micro puis dites par exemple : « 100 euros en francs CFA », « 50 dollars en dirhams » ou « 10 000 FCFA en dollars ».'}
            </p>
          </div>
          <div className="shrink-0">
            <MicRecorderButton
              variantId={variantId}
              dictationLanguage="auto"
              uiLanguage={uiLanguage}
              onTranscript={(txt) => handleVoiceTranscript(txt)}
              onError={(msg) => setVoiceError(msg)}
              billingToken={billingToken}
            />
          </div>
        </div>

        {/* Example quick-test phrases */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-[#FAF5EA]/65">
            {isFf ? 'Yeruuji :' : 'Exemples rapides :'}
          </span>
          {[
            '100 euros en francs CFA',
            '50 dollars en dirhams',
            '10 000 FCFA en euros',
            '200 livres sterling en USD',
          ].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleVoiceTranscript(sample)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B3528] hover:bg-[#104635] border border-[#D4B059]/35 text-[11px] font-medium text-[#EED285] transition-colors min-h-[34px]"
            >
              « {sample} »
            </button>
          ))}
        </div>

        {voiceTranscript && (
          <div
            role="status"
            className="rounded-xl bg-[#0B3528] border border-[#D4B059]/40 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
          >
            <div className="space-y-0.5">
              <span className="text-[#FAF5EA]/70">
                {isFf ? 'Ko naniraa :' : 'Phrase reconnue : '}
              </span>
              <strong className="text-[#FAF5EA]">« {voiceTranscript} »</strong>
            </div>
            {voiceStatusMsg && (
              <span className="inline-flex items-center gap-1.5 font-bold text-[#EED285] tabular-nums">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{voiceStatusMsg}</span>
              </span>
            )}
          </div>
        )}

        {voiceError && (
          <p className="text-xs text-amber-200 bg-amber-950/50 border border-amber-400/40 rounded-xl px-3.5 py-2">
            {voiceError}
          </p>
        )}
      </div>

      {/* WRITTEN CONVERSION CONTROLS */}
      <div className="space-y-4">
        {/* Quick Filter across all 195 countries' currencies */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C5B2B] dark:text-[#E5C675] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder={
                isFf
                  ? 'Filtre leydi walla kaalis (195 leyɗeele)…'
                  : 'Filtrer par pays ou devise (Sénégal, Maroc, Japon, Brésil, USD…)'
              }
              aria-label="Filtrer les devises des 195 pays"
              className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#D4B059]/55 dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] text-xs sm:text-sm text-[#0D3B2E] dark:text-[#FAF5EA] placeholder:text-[#66756F] min-h-[42px]"
            />
          </div>

          {/* Quick amount presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[10, 50, 100, 500, 1000, 10000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeAmount(String(preset))}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums min-h-[36px] border transition-colors ${
                  Number(convAmount) === preset
                    ? 'bg-[#06261C] text-[#EED285] border-[#D4B059]'
                    : 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#244237] hover:border-[#C5983D]'
                }`}
              >
                {preset.toLocaleString('fr-FR')}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs Row: Amount | From | Swap | To */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <label className="md:col-span-3 space-y-1 text-xs">
            <span className="font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">
              {isFf ? 'Tolno kaalis' : isEn ? 'Amount' : 'Montant à convertir'}
            </span>
            <input
              type="number"
              min={0}
              step="any"
              value={convAmount}
              onChange={(e) => onChangeAmount(e.target.value)}
              className="w-full rounded-xl border border-[#D4B059]/65 dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-base font-bold text-[#0D3B2E] dark:text-[#FAF5EA] tabular-nums min-h-[46px]"
            />
          </label>

          <label className="md:col-span-4 space-y-1 text-xs">
            <span className="font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">
              {isFf ? 'Kaalis iwdi' : isEn ? 'From currency' : 'Devise source'}
            </span>
            <select
              value={convFrom}
              onChange={(e) => onChangeFrom(e.target.value)}
              className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#FAF5EA] min-h-[46px]"
            >
              {(filteredCurrencies.length > 0 ? filteredCurrencies : worldCurrencies).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.countriesLabel}
                </option>
              ))}
            </select>
          </label>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Inverser les deux devises"
              title="Inverser les deux devises"
              className="w-full md:w-11 h-[46px] rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] hover:bg-[#EFE5D1] dark:hover:bg-[#1A332A] border border-[#D4B059]/60 text-[#0D3B2E] dark:text-[#EED285] flex items-center justify-center transition-colors"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          </div>

          <label className="md:col-span-4 space-y-1 text-xs">
            <span className="font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">
              {isFf ? 'Kaalis faandaare' : isEn ? 'To currency' : 'Devise cible'}
            </span>
            <select
              value={convTo}
              onChange={(e) => onChangeTo(e.target.value)}
              className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#FAF5EA] min-h-[46px]"
            >
              {(filteredCurrencies.length > 0 ? filteredCurrencies : worldCurrencies).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.countriesLabel}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* High-Contrast Result Banner + Voice Readout (Charon) */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/60 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#FAF5EA]/75 tabular-nums">
                {numericAmount.toLocaleString('fr-FR')} {fromCurrency?.code} ({fromCurrency?.nameFr}) =
              </div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#EED285] tabular-nums leading-tight">
                {convertedValue.toLocaleString('fr-FR', {
                  minimumFractionDigits:
                    toCurrency && toCurrency.decimals > 0 && !Number.isInteger(convertedValue)
                      ? toCurrency.decimals
                      : 0,
                  maximumFractionDigits: toCurrency?.decimals ?? 2,
                })}{' '}
                <span>{toCurrency?.symbol}</span>
              </div>
              <div className="text-xs text-[#FAF5EA]/82">
                {toCurrency?.code} · {toCurrency?.nameFr} — {toCurrency?.countriesLabel}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <SpeakButton
                text={spokenSummaryFr}
                textLanguage="fr"
                uiLanguage={uiLanguage}
                variantId={variantId}
                billingToken={billingToken}
              />
              <SpeakButton
                text={spokenSummaryFf}
                textLanguage="ff"
                uiLanguage="ff"
                variantId={variantId}
                billingToken={billingToken}
                compact
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#FAF5EA]/15 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FAF5EA]/80 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#EED285] shrink-0" />
              <span>
                1 {fromCurrency?.code} ≈ {unitRate.toLocaleString('fr-FR')} {toCurrency?.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                1 {toCurrency?.code} ≈ {inverseRate.toLocaleString('fr-FR')} {fromCurrency?.code}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#EED285]">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>Voix d’homme Charon</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
