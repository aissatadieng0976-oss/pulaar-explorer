// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Hash,
  Minus,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  decomposePulaarNumber,
  formatNumberDisplay,
  MAX_SUPPORTED_NUMBER,
  numberToFrench,
  numberToPulaar,
  NUMBERS_0_TO_100,
  NUMBERS_HUNDREDS,
  NUMBERS_MILLIONS,
  NUMBERS_THOUSANDS,
  QUICK_CONVERTER_PRESETS,
  type ReferenceNumberItem,
} from '../lib/pulaarNumbers';
import { SpeakButton } from './VoiceControls';
import type { LearnedItemCategory } from '../lib/learningProgress';
import type { UILanguage } from '../types/pulaar';

interface PulaarNumbersWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  calmReading?: boolean;
  learnedIdSet: Set<string>;
  onToggleLearned: (item: {
    id: string;
    label: string;
    gloss?: string;
    category: LearnedItemCategory;
  }) => void;
  onAudioError: (msg: string) => void;
}

type NumberRangeTab = '0-100' | 'hundreds' | 'thousands' | 'millions';
type SubRange0To100 = '0-20' | '21-40' | '41-60' | '61-80' | '81-100' | 'all';

export const PulaarNumbersWorkspace: React.FC<PulaarNumbersWorkspaceProps> = ({
  uiLanguage,
  billingToken,
  calmReading = false,
  learnedIdSet,
  onToggleLearned,
  onAudioError,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';

  const [rawInput, setRawInput] = useState<string>('2026');
  const [copied, setCopied] = useState(false);
  const [rangeTab, setRangeTab] = useState<NumberRangeTab>('0-100');
  const [subRange, setSubRange] = useState<SubRange0To100>('0-20');
  const [searchQuery, setSearchQuery] = useState('');

  const numericValue = useMemo(() => {
    const digitsOnly = rawInput.replace(/[^\d]/g, '');
    if (!digitsOnly) return 0;
    const parsed = Number(digitsOnly);
    if (!Number.isFinite(parsed)) return MAX_SUPPORTED_NUMBER;
    return Math.min(Math.max(0, Math.floor(parsed)), MAX_SUPPORTED_NUMBER);
  }, [rawInput]);

  const isEmptyInput = rawInput.replace(/[^\d]/g, '').length === 0;
  const pulaarResult = useMemo(() => numberToPulaar(numericValue), [numericValue]);
  const frenchResult = useMemo(() => numberToFrench(numericValue), [numericValue]);
  const breakdown = useMemo(() => decomposePulaarNumber(numericValue), [numericValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 12);
    setRawInput(digits);
    setCopied(false);
  };

  const handleStep = (delta: number) => {
    const next = Math.min(MAX_SUPPORTED_NUMBER, Math.max(0, numericValue + delta));
    setRawInput(String(next));
    setCopied(false);
  };

  const handlePickNumber = (val: number) => {
    setRawInput(String(val));
    setCopied(false);
  };

  const handleCopyResult = async () => {
    try {
      await navigator.clipboard.writeText(pulaarResult);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const activeItems: ReferenceNumberItem[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    if (rangeTab === '0-100') {
      let base = NUMBERS_0_TO_100;
      if (!q && subRange !== 'all') {
        const [minStr, maxStr] = subRange.split('-');
        const min = Number(minStr);
        const max = Number(maxStr);
        base = NUMBERS_0_TO_100.filter((item) => item.value >= min && item.value <= max);
      }
      if (!q) return base;
      return NUMBERS_0_TO_100.filter(
        (item) =>
          String(item.value).includes(q) ||
          item.pulaar.toLowerCase().includes(q) ||
          item.french.toLowerCase().includes(q)
      );
    }

    const source =
      rangeTab === 'hundreds'
        ? NUMBERS_HUNDREDS
        : rangeTab === 'thousands'
        ? NUMBERS_THOUSANDS
        : NUMBERS_MILLIONS;

    if (!q) return source;
    return source.filter(
      (item) =>
        String(item.value).includes(q) ||
        formatNumberDisplay(item.value).replace(/\u202F/g, ' ').includes(q) ||
        item.pulaar.toLowerCase().includes(q) ||
        item.french.toLowerCase().includes(q)
    );
  }, [rangeTab, subRange, searchQuery]);

  const copy = useMemo(() => {
    if (isFf) {
      return {
        converterTitle: 'Waylirde limooje e Pulaar',
        converterSubtitle:
          'Winndu limre kala (gila 0 haa 999 miliyaar) ngam yiyde binndol mum timmungol e Pulaar e heɗaade no nde wiyortee.',
        inputLabel: 'Limre winndeteende',
        inputPlaceholder: 'Yeru : 2026',
        pulaarLabel: 'E Pulaar (binndol timmungol)',
        frenchLabel: 'E Farayse',
        breakdownLabel: 'No limre ndee mahiraa (e = « et »)',
        presetsLabel: 'Yeruuje yaawɗe :',
        copyBtn: 'Natto',
        copiedBtn: 'Nattaama',
        clearBtn: 'Momtu',
        explorerTitle: 'Doggol limooje e hitoore mum en',
        searchPlaceholder: 'Yiylo limre walla helmere…',
        tab0To100: '0 haa 100',
        tabHundreds: 'Teemedde (100–900)',
        tabThousands: 'Ujunaaje (1 000+)',
        tabMillions: 'Miliyoŋaaji (1 000 000+)',
        all0To100: 'Fof (0–100)',
        grammarNoteTitle: 'Kuulal celluka',
        grammarNotes: {
          '0-100':
            'Pulaar ina huutoroo limto joyi-joyi hakkunde 6 e 9 (jeegom = 5+1, jeeɗiɗi = 5+2, jeetati = 5+3, jeenayi = 5+4). 20 wiyetee ko « noogas », gila 30 haa 90 ko « cappanɗe + limre ». Taƴe ɗee kawrete ko e « e ».',
          hundreds:
            '100 ko « teemedere » (gooto). Gila e 200 haa 900, nde wonta « teemedde » (keewal) rewi heen limre ndee : teemedde ɗiɗi (200), teemedde joyi (500).',
          thousands:
            '1 000 ko « ujunere » (gooto). Gila e 2 000, nde wonta « ujunaaje » (keewal) : ujunaaje ɗiɗi (2 000), ujunaaje sappo (10 000), ujunaaje teemedere (100 000).',
          millions:
            '1 000 000 ko « miliyoŋ » (aadaaji kadi « ujunere ujunaaje »). Keewal mum ko « miliyoŋaaji » : miliyoŋaaji ɗiɗi (2 000 000). 1 000 000 000 ko « miliyaar ».',
        } as Record<NumberRangeTab, string>,
        useInConverter: 'Huutoro e waylirde',
        markLearned: 'Janngaa',
        markedLearned: 'Janngaama',
        emptySearch: 'Alaa limre yahdunde e njiylawu maa.',
      };
    }

    if (isEn) {
      return {
        converterTitle: 'Automatic Pulaar Number Converter',
        converterSubtitle:
          'Enter any number (from 0 up to 999 billion) to spell it out automatically in Pulaar and listen to its pronunciation.',
        inputLabel: 'Number to convert',
        inputPlaceholder: 'e.g. 2026',
        pulaarLabel: 'In Pulaar (written in full)',
        frenchLabel: 'French equivalent',
        breakdownLabel: 'How it is constructed (e = “and”)',
        presetsLabel: 'Quick examples:',
        copyBtn: 'Copy',
        copiedBtn: 'Copied',
        clearBtn: 'Reset',
        explorerTitle: 'Reference Tables with Audio Pronunciation',
        searchPlaceholder: 'Search a number or word…',
        tab0To100: '0 to 100',
        tabHundreds: 'Hundreds (100–900)',
        tabThousands: 'Thousands (1,000+)',
        tabMillions: 'Millions (1,000,000+)',
        all0To100: 'All (0–100)',
        grammarNoteTitle: 'Grammar key',
        grammarNotes: {
          '0-100':
            'Pulaar uses a base-5 structure for 6 to 9 (jeegom = 5+1, jeeɗiɗi = 5+2, jeetati = 5+3, jeenayi = 5+4). Twenty has its own root (“noogas”), and 30–90 use “cappanɗe + unit”. Compound numbers link parts with “e”.',
          hundreds:
            '100 is singular “teemedere”. From 200 to 900 it takes the plural form “teemedde” followed by the multiplier: teemedde ɗiɗi (200), teemedde joyi (500).',
          thousands:
            '1,000 is singular “ujunere”. From 2,000 onward it becomes plural “ujunaaje”: ujunaaje ɗiɗi (2,000), ujunaaje sappo (10,000), ujunaaje teemedere (100,000).',
          millions:
            '1,000,000 is “miliyoŋ” (traditionally also “ujunere ujunaaje”). The plural is “miliyoŋaaji”: miliyoŋaaji ɗiɗi (2,000,000). One billion is “miliyaar”.',
        } as Record<NumberRangeTab, string>,
        useInConverter: 'Load in converter',
        markLearned: 'Learned',
        markedLearned: 'Learned',
        emptySearch: 'No numbers match your search.',
      };
    }

    return {
      converterTitle: 'Convertisseur automatique en toutes lettres',
      converterSubtitle:
        'Saisissez n’importe quel nombre (de 0 à 999 milliards) pour obtenir instantanément son écriture en pulaar et sa prononciation audio.',
      inputLabel: 'Nombre à convertir',
      inputPlaceholder: 'Ex. 2026',
      pulaarLabel: 'En pulaar (en toutes lettres)',
      frenchLabel: 'Équivalent en français',
      breakdownLabel: 'Décomposition pédagogique (« e » = et)',
      presetsLabel: 'Exemples rapides :',
      copyBtn: 'Copier',
      copiedBtn: 'Copié',
      clearBtn: 'Réinitialiser',
      explorerTitle: 'Chiffres et nombres avec prononciation audio',
      searchPlaceholder: 'Rechercher un chiffre ou un mot…',
      tab0To100: '0 à 100',
      tabHundreds: 'Centaines',
      tabThousands: 'Milliers',
      tabMillions: 'Millions',
      all0To100: 'Tous (0–100)',
      grammarNoteTitle: 'Repère linguistique',
      grammarNotes: {
        '0-100':
          'Le pulaar suit une logique quinaire (base 5) de 6 à 9 : jeegom (5+1), jeeɗiɗi (5+2), jeetati (5+3), jeenayi (5+4). Vingt possède son propre mot (« noogas »), et les dizaines de 30 à 90 se forment avec « cappanɗe + unité ». Les éléments se relient par « e ».',
        hundreds:
          '100 se dit « teemedere » (singulier). À partir de 200, la centaine passe au pluriel « teemedde » suivi du multiplicateur : teemedde ɗiɗi (200), teemedde joyi (500).',
        thousands:
          '1 000 se dit « ujunere » (singulier). À partir de 2 000, le millier devient « ujunaaje » (pluriel) : ujunaaje ɗiɗi (2 000), ujunaaje sappo (10 000), ujunaaje teemedere (100 000).',
        millions:
          '1 000 000 se dit « miliyoŋ » (et traditionnellement « ujunere ujunaaje »). Au pluriel : « miliyoŋaaji » (ex. miliyoŋaaji ɗiɗi pour 2 000 000). Le milliard se dit « miliyaar ».',
      } as Record<NumberRangeTab, string>,
      useInConverter: 'Voir dans le convertisseur',
      markLearned: 'Appris',
      markedLearned: 'Appris',
      emptySearch: 'Aucun nombre ne correspond à votre recherche.',
    };
  }, [isFf, isEn]);

  const rangeTabs: Array<{ id: NumberRangeTab; label: string }> = [
    { id: '0-100', label: copy.tab0To100 },
    { id: 'hundreds', label: copy.tabHundreds },
    { id: 'thousands', label: copy.tabThousands },
    { id: 'millions', label: copy.tabMillions },
  ];

  const subRanges: Array<{ id: SubRange0To100; label: string }> = [
    { id: '0-20', label: '0–20' },
    { id: '21-40', label: '21–40' },
    { id: '41-60', label: '41–60' },
    { id: '61-80', label: '61–80' },
    { id: '81-100', label: '81–100' },
    { id: 'all', label: copy.all0To100 },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Primary Focal Anchor: Automatic Number-to-Words Converter */}
      <section
        aria-labelledby="pulaar-number-converter-heading"
        className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 overflow-hidden"
      >
        <div className="p-5 sm:p-7 space-y-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2
              id="pulaar-number-converter-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#FAF5EA] text-balance"
            >
              {copy.converterTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/80 leading-relaxed">
              {copy.converterSubtitle}
            </p>
          </div>

          {/* Two-zone interactive converter stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left zone: Numeric Input + Stepper + Quick Presets */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-xl bg-[#041B14]/80 border border-[#D4B059]/25">
              <div className="space-y-2.5">
                <label
                  htmlFor="pulaar-number-input"
                  className="block text-xs font-medium text-[#EED285]"
                >
                  {copy.inputLabel}
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    disabled={numericValue <= 0}
                    aria-label="-1"
                    className="min-h-[46px] min-w-[44px] rounded-xl bg-[#0D3B2E] hover:bg-[#144F3E] text-[#FAF5EA] border border-[#D4B059]/30 flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <input
                    id="pulaar-number-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={rawInput}
                    onChange={handleInputChange}
                    placeholder={copy.inputPlaceholder}
                    className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[#06261C] border border-[#D4B059]/45 text-xl sm:text-2xl font-mono font-semibold tabular-nums text-[#FAF5EA] placeholder:text-[#FAF5EA]/35 focus:outline-none focus:ring-2 focus:ring-[#EED285]"
                  />

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    disabled={numericValue >= MAX_SUPPORTED_NUMBER}
                    aria-label="+1"
                    className="min-h-[46px] min-w-[44px] rounded-xl bg-[#0D3B2E] hover:bg-[#144F3E] text-[#FAF5EA] border border-[#D4B059]/30 flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs text-[#FAF5EA]/70 pt-0.5">
                  <span className="font-mono tabular-nums">
                    {formatNumberDisplay(numericValue)}
                  </span>
                  {!isEmptyInput && numericValue !== 0 && (
                    <button
                      type="button"
                      onClick={() => handlePickNumber(0)}
                      className="inline-flex items-center gap-1 text-[#EED285] hover:underline min-h-[28px]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{copy.clearBtn}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick numeric presets */}
              <div className="space-y-2 pt-3 border-t border-[#D4B059]/20">
                <span className="block text-[11px] font-medium text-[#FAF5EA]/70">
                  {copy.presetsLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CONVERTER_PRESETS.map((preset) => {
                    const isActive = numericValue === preset && !isEmptyInput;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePickNumber(preset)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors min-h-[34px] whitespace-nowrap ${
                          isActive
                            ? 'bg-[#EED285] text-[#052319] font-semibold'
                            : 'bg-[#0D3B2E]/90 text-[#FAF5EA]/90 hover:bg-[#144F3E] border border-[#D4B059]/25'
                        }`}
                      >
                        {formatNumberDisplay(preset)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right zone: Live Pulaar Spelling + Audio Pronunciation + Decomposition */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-xl bg-[#072E22]/90 border border-[#D4B059]/35">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs font-medium text-[#EED285]">
                    {copy.pulaarLabel}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyResult()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#041B14]/80 hover:bg-[#0D3B2E] border border-[#D4B059]/35 text-xs font-semibold text-[#FAF5EA] min-h-[36px] whitespace-nowrap transition-colors"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#6EE7B7]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#EED285]" />
                      )}
                      <span>{copied ? copy.copiedBtn : copy.copyBtn}</span>
                    </button>

                    <SpeakButton
                      text={pulaarResult}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      onError={onAudioError}
                      billingToken={billingToken}
                    />
                  </div>
                </div>

                <div className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] leading-snug break-words">
                  {pulaarResult}
                </div>

                <div className="text-xs sm:text-sm text-[#FAF5EA]/75 leading-relaxed">
                  <span className="text-[#EED285]/85">{copy.frenchLabel} : </span>
                  <span className="capitalize">{frenchResult}</span>
                </div>
              </div>

              {/* Pedagogical structural breakdown */}
              <div className="pt-3.5 border-t border-[#D4B059]/20 space-y-2">
                <div className="text-[11px] font-medium text-[#FAF5EA]/70">
                  {copy.breakdownLabel}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs">
                  {breakdown.map((part, idx) => (
                    <React.Fragment key={`${part.value}-${idx}`}>
                      {idx > 0 && (
                        <span className="font-semibold text-[#EED285]" aria-hidden="true">
                          + e +
                        </span>
                      )}
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#041B14]/75 border border-[#D4B059]/25">
                        <span className="font-mono tabular-nums text-[#EED285] font-semibold">
                          {formatNumberDisplay(part.value)}
                        </span>
                        <span className="text-[#FAF5EA]/50 mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#FAF5EA] font-medium">{part.pulaar}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Reference Explorer: 0-100, Hundreds, Thousands, Millions */}
      <section aria-labelledby="pulaar-numbers-reference-heading" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-[#9A7426] dark:text-[#D4B059] shrink-0" />
            <h2
              id="pulaar-numbers-reference-heading"
              className="font-display text-xl sm:text-2xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]"
            >
              {copy.explorerTitle}
            </h2>
          </div>

          {/* Inline search */}
          <div className="relative w-full md:w-64">
            <Search
              className="w-4 h-4 text-[#56655F] dark:text-[#9EB3A9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] text-sm text-[#0D3B2E] dark:text-[#F3EFE6] placeholder:text-[#788781] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
            />
          </div>
        </div>

        {/* Range Category Segmented Tabs */}
        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-xl overflow-x-auto">
          {rangeTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRangeTab(tab.id);
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                rangeTab === tab.id
                  ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] font-semibold'
                  : 'text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub-range filter when browsing 0-100 */}
        {rangeTab === '0-100' && !searchQuery.trim() && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {subRanges.map((sr) => (
              <button
                key={sr.id}
                type="button"
                onClick={() => setSubRange(sr.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors min-h-[34px] whitespace-nowrap border ${
                  subRange === sr.id
                    ? 'bg-[#F3E9D2] dark:bg-[#D4B059]/20 text-[#7C5B16] dark:text-[#EED285] border-[#D4B059]/50'
                    : 'bg-white dark:bg-[#11221C] text-[#56655F] dark:text-[#9EB3A9] border-[#E7E1D4] dark:border-[#21362D] hover:border-[#B8923A]/45'
                }`}
              >
                {sr.label}
              </button>
            ))}
          </div>
        )}

        {/* Contextual Linguistic Rule Callout (clean hairline container, no thick left bar) */}
        <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#142721] border border-[#E7E1D4] dark:border-[#243B32] px-4 py-3.5 text-xs sm:text-sm text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed">
          <span className="font-semibold text-[#0D3B2E] dark:text-[#EED285]">
            {copy.grammarNoteTitle} :{' '}
          </span>
          <span>{copy.grammarNotes[rangeTab]}</span>
        </div>

        {/* Numbers Grid */}
        {activeItems.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-8 text-center text-sm text-[#56655F] dark:text-[#9EB3A9]">
            {copy.emptySearch}
          </div>
        ) : (
          <div
            className={
              calmReading
                ? 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
            }
          >
            {activeItems.map((item) => {
              const recordId = `number:${item.value}`;
              const isLearned = learnedIdSet.has(recordId);
              const note = isFf ? item.noteFf : item.noteFr;

              return (
                <article
                  key={item.value}
                  className="bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors hover:border-[#B8923A]/55"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handlePickNumber(item.value)}
                      title={copy.useInConverter}
                      className="text-left group min-w-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] rounded-lg"
                    >
                      <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-[#9A7426] dark:text-[#EED285] group-hover:underline">
                        {formatNumberDisplay(item.value)}
                      </div>
                      <div className="font-display text-base sm:text-lg font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] mt-0.5 leading-snug break-words">
                        {item.pulaar}
                      </div>
                      <div className="text-xs text-[#56655F] dark:text-[#9EB3A9] capitalize mt-0.5">
                        {item.french}
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <SpeakButton
                        text={item.pulaar}
                        textLanguage="ff"
                        uiLanguage={uiLanguage}
                        onError={onAudioError}
                        billingToken={billingToken}
                        compact
                      />
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#EFE9DC] dark:border-[#1E332A] flex items-center justify-between gap-2">
                    <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] leading-snug min-w-0">
                      {note ? note : formatNumberDisplay(item.value)}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onToggleLearned({
                          id: recordId,
                          label: `${formatNumberDisplay(item.value)} · ${item.pulaar}`,
                          gloss: item.french,
                          category: 'vocab',
                        })
                      }
                      aria-pressed={isLearned}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors min-h-[30px] whitespace-nowrap shrink-0 ${
                        isLearned
                          ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/55 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/40 dark:border-[#34D399]/50'
                          : 'bg-[#FAF7F0] dark:bg-[#152923] text-[#475569] dark:text-[#9AB2A7] border-[#D8D1C0] dark:border-[#2C4D41] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                      }`}
                    >
                      <Check
                        className={`w-3 h-3 ${isLearned ? 'opacity-100' : 'opacity-45'}`}
                      />
                      <span>{isLearned ? copy.markedLearned : copy.markLearned}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
