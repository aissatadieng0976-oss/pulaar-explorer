// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  Globe,
  Languages,
  Loader2,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import {
  INSTANT_TIME_LANGUAGES,
  SAHEL_PULAAR_SEASONS,
  UNIVERSAL_SEASONS,
  WEEK_DAYS_MULTILINGUAL,
  YEAR_MONTHS_MULTILINGUAL,
  type InstantTimeLangCode,
} from '../data/worldTimeAndSeasons';
import { UNIVERSAL_LANGUAGE_OPTIONS } from '../data/universalLanguages';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import { SpeakButton } from './VoiceControls';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface WorldTimeAndSeasonsSectionProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  onExploreLiveTopic?: (topic: string) => void;
}

type TimeSubTab = 'saisons' | 'jours' | 'mois';

interface DynamicLanguageBundle {
  languageLabel: string;
  seasons: string[];
  days: string[];
  months: string[];
}

export const WorldTimeAndSeasonsSection: React.FC<WorldTimeAndSeasonsSectionProps> = ({
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  onExploreLiveTopic,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const [subTab, setSubTab] = useState<TimeSubTab>('saisons');
  const [selectedLang, setSelectedLang] = useState<InstantTimeLangCode>('en');
  const [customLangInput, setCustomLangInput] = useState('');
  const [dynamicBundle, setDynamicBundle] = useState<DynamicLanguageBundle | null>(null);
  const [loadingCustomLang, setLoadingCustomLang] = useState(false);
  const [customLangError, setCustomLangError] = useState('');

  const selectedInstantMeta = useMemo(
    () =>
      INSTANT_TIME_LANGUAGES.find((l) => l.code === selectedLang) || INSTANT_TIME_LANGUAGES[2],
    [selectedLang]
  );

  // Quick list of extra world languages beyond the 19 instant ones
  const extraWorldLanguages = useMemo(() => {
    const instantSet = new Set<string>(INSTANT_TIME_LANGUAGES.map((l) => l.code));
    return UNIVERSAL_LANGUAGE_OPTIONS.filter(
      (opt) => !opt.code.startsWith('ff-') && !instantSet.has(opt.code)
    );
  }, []);

  const translateIntoAnyLanguage = async (targetName: string, targetCode?: string) => {
    const cleanName = targetName.trim();
    if (!cleanName) return;

    // Check if it matches one of the 19 instant languages first
    const norm = cleanName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    const instantMatch = INSTANT_TIME_LANGUAGES.find((l) => {
      const a = l.labelFr.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const b = l.nativeName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return a === norm || b === norm || l.code === norm;
    });
    if (instantMatch) {
      setSelectedLang(instantMatch.code);
      setDynamicBundle(null);
      setCustomLangError('');
      return;
    }

    setLoadingCustomLang(true);
    setCustomLangError('');

    const sourceTexts = [
      ...UNIVERSAL_SEASONS.map((s) => s.names.fr),
      ...WEEK_DAYS_MULTILINGUAL.map((d) => d.names.fr),
      ...YEAR_MONTHS_MULTILINGUAL.map((m) => m.names.fr),
    ];

    try {
      const resp = await fetch('/api/translate/ui-batch', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguageCode: targetCode || cleanName.toLowerCase().slice(0, 12),
          targetLanguageName: cleanName,
          dialectInstruction: `Traduis fidèlement chaque nom de saison, jour de la semaine ou mois de l'année en ${cleanName}. Donne le mot authentique dans l'écriture officielle (et la prononciation latine entre parenthèses si écriture non latine).`,
          texts: sourceTexts,
        }),
      });
      if (!resp.ok) {
        throw new Error('Traduction momentanément indisponible');
      }
      const data = (await resp.json()) as { translations?: string[] };
      const tr = Array.isArray(data.translations) ? data.translations : [];
      if (tr.length < sourceTexts.length) {
        throw new Error('Réponse incomplète du traducteur');
      }
      setDynamicBundle({
        languageLabel: cleanName,
        seasons: tr.slice(0, 4),
        days: tr.slice(4, 11),
        months: tr.slice(11, 23),
      });
    } catch {
      setCustomLangError(
        `Impossible de traduire vers « ${cleanName} » pour le moment. Vérifiez le nom de la langue ou réessayez.`
      );
    } finally {
      setLoadingCustomLang(false);
    }
  };

  useEffect(() => {
    setCustomLangError('');
  }, [selectedLang]);

  const activeTargetLabel = dynamicBundle
    ? dynamicBundle.languageLabel
    : `${selectedInstantMeta.labelFr} (${selectedInstantMeta.nativeName})`;

  const activeTargetDir: 'ltr' | 'rtl' =
    !dynamicBundle && selectedInstantMeta.dir === 'rtl' ? 'rtl' : 'ltr';

  const getSeasonTargetValue = (idx: number) =>
    dynamicBundle ? dynamicBundle.seasons[idx] : UNIVERSAL_SEASONS[idx].names[selectedLang];

  const getDayTargetValue = (idx: number) =>
    dynamicBundle ? dynamicBundle.days[idx] : WEEK_DAYS_MULTILINGUAL[idx].names[selectedLang];

  const getMonthTargetValue = (idx: number) =>
    dynamicBundle ? dynamicBundle.months[idx] : YEAR_MONTHS_MULTILINGUAL[idx].names[selectedLang];

  return (
    <section
      aria-label="Saisons, Jours et Mois dans toutes les langues"
      className="space-y-5"
    >
      {/* Editorial Forest-Green & Gold Header + World Language Selector */}
      <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
            {isFf
              ? 'Dumunnaaji, Balɗe & Lebbi e ɗemɗe winndere fof · Daande Charon'
              : 'Calendrier Universel & Saisons du Monde · Pulaar + Toutes les langues'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
            {isFf
              ? 'Dumunnaaji, Balɗe Yontere & Lebbi Hitaande'
              : isEn
              ? 'Seasons, Days & Months in All Languages'
              : 'Saisons, Jours & Mois dans toutes les langues'}
          </h2>
          <p className="text-xs sm:text-sm text-[#FAF5EA]/85 max-w-3xl leading-relaxed">
            {isFf
              ? 'Janngu dumunnaaji Sahel (Ndunngu, Kawle, Dabbunde, Ceɗɗu), balɗe 7 yontere e lebbi 12 hitaande e Pulaar e kala ɗemngal aduna, e daande gorko Charon.'
              : 'Découvrez les 5 saisons authentiques du Sahel en Pulaar, les 4 saisons universelles, les 7 jours de la semaine et les 12 mois de l’année dans 19 langues instantanées ou n’importe quelle autre langue du monde, avec lecture vocale Charon.'}
          </p>
        </div>

        {/* Language Picker Row: 19 Instant Languages + Any Other World Language */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
          <label className="lg:col-span-6 space-y-1 text-xs">
            <span className="font-semibold text-[#EED285] inline-flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" />
              <span>Langue de comparaison instantanée (19 langues + 50+ langues du monde)</span>
            </span>
            <select
              value={dynamicBundle ? '__custom__' : selectedLang}
              onChange={(e) => {
                const val = e.target.value;
                if (val.startsWith('extra:')) {
                  const code = val.slice(6);
                  const found = extraWorldLanguages.find((o) => o.code === code);
                  if (found) {
                    void translateIntoAnyLanguage(found.frenchName, found.code);
                  }
                } else if (val !== '__custom__') {
                  setDynamicBundle(null);
                  setSelectedLang(val as InstantTimeLangCode);
                }
              }}
              aria-label="Choisir une langue du monde pour afficher les saisons, jours et mois"
              className="w-full rounded-xl bg-[#093225] border border-[#D4B059]/55 px-3.5 py-2.5 text-sm font-semibold text-[#FAF5EA] min-h-[44px]"
            >
              {dynamicBundle && (
                <option value="__custom__">
                  Traduction active : {dynamicBundle.languageLabel}
                </option>
              )}
              <optgroup label="Langues instantanées — Afrique & Pulaar">
                {INSTANT_TIME_LANGUAGES.filter((l) => l.group === 'pulaar_afrique').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.labelFr} — {lang.nativeName}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Langues instantanées — Monde">
                {INSTANT_TIME_LANGUAGES.filter((l) => l.group === 'monde').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.labelFr} — {lang.nativeName}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Toutes les autres langues vivantes (traduction en direct)">
                {extraWorldLanguages.map((lang) => (
                  <option key={lang.code} value={`extra:${lang.code}`}>
                    {lang.frenchName} — {lang.nativeName}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          {/* Free-text any language in the world translator */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void translateIntoAnyLanguage(customLangInput);
            }}
            className="lg:col-span-6 space-y-1 text-xs"
          >
            <span className="font-semibold text-[#EED285] inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>Traduire dans n’importe quelle autre langue du monde</span>
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customLangInput}
                onChange={(e) => setCustomLangInput(e.target.value)}
                placeholder="Ex. Soninké, Sérère, Diola, Amazigh, Malgache, Persan, Grec, Thaï…"
                aria-label="Saisir n'importe quelle langue du monde"
                className="flex-1 rounded-xl bg-[#093225] border border-[#D4B059]/50 px-3.5 py-2.5 text-sm text-[#FAF5EA] placeholder:text-[#FAF5EA]/55 min-h-[44px]"
              />
              <button
                type="submit"
                disabled={loadingCustomLang || !customLangInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[44px] whitespace-nowrap disabled:opacity-55 hover:brightness-105"
              >
                {loadingCustomLang ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Traduire</span>
              </button>
            </div>
          </form>
        </div>

        {customLangError && (
          <p className="text-xs text-amber-200 bg-amber-950/50 border border-amber-400/40 rounded-xl px-3.5 py-2">
            {customLangError}
          </p>
        )}
      </div>

      {/* 3 Sub-Tabs: Saisons | Jours | Mois */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['saisons', isFf ? 'Dumunnaaji (Saisons)' : 'Saisons du Sahel & du Monde', Sun],
            ['jours', isFf ? 'Balɗe 7 yontere' : '7 Jours de la semaine', CalendarDays],
            ['mois', isFf ? 'Lebbi 12 hitaande' : '12 Mois de l’année', Calendar],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] border transition-colors ${
                active
                  ? 'bg-[#06261C] dark:bg-[#D4B059] text-[#EED285] dark:text-[#06261C] border-[#D4B059]/60'
                  : 'bg-white dark:bg-[#0E201A] text-[#273831] dark:text-[#C5D5CD] border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== 1. SAISONS ==================== */}
      {subTab === 'saisons' && (
        <div className="space-y-7">
          {/* A. 4 Universal Seasons in Pulaar + Chosen World Language */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
                Les 4 saisons universelles — Pulaar · Français · {activeTargetLabel}
              </h3>
              <SpeechReaderBar
                id="universal-seasons-all"
                text={UNIVERSAL_SEASONS.map(
                  (s, idx) => `${s.names.fr}, en Pulaar ${s.names.ff}, ${getSeasonTargetValue(idx)}`
                ).join('. ')}
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {UNIVERSAL_SEASONS.map((season, idx) => {
                const targetVal = getSeasonTargetValue(idx);
                return (
                  <div
                    key={season.id}
                    className="overflow-hidden rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <WikimediaDocPhoto
                        query={season.wikimediaQuery || season.names.en}
                        fallbackQuery={season.wikimediaFallback || season.names.en}
                        alt={season.names.fr}
                        className="h-36 w-full"
                      />
                      <div className="p-4 space-y-2">
                        <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                          {season.names.fr} · {season.names.en}
                        </div>
                        <div
                          dir={activeTargetDir}
                          className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA] leading-snug"
                        >
                          {targetVal}
                        </div>
                        <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                          Pulaar : {season.names.ff}{' '}
                          <span className="font-normal text-[#53635C] dark:text-[#9DB2A8]">
                            {season.phoneticPulaar}
                          </span>
                        </div>
                        <p className="text-xs text-[#4A5A53] dark:text-[#B4C8BF] leading-relaxed">
                          {isFf ? season.noteFf : season.noteFr}
                        </p>
                      </div>
                    </div>
                    <div className="mx-4 mb-4 pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                      <SpeakButton
                        text={`${season.names.ff}. ${season.names.fr}. ${targetVal}`}
                        textLanguage="ff"
                        uiLanguage={uiLanguage}
                        variantId={variantId}
                        billingToken={billingToken}
                        compact
                      />
                      {onExploreLiveTopic && (
                        <button
                          type="button"
                          onClick={() => onExploreLiveTopic(season.names.fr)}
                          className="text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285] hover:underline min-h-[36px]"
                        >
                          Wikipédia
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* B. 5 Authentic Pulaar Sahel Seasons */}
          <div className="space-y-3">
            <div className="space-y-0.5">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
                Les 5 saisons authentiques du Sahel & du Fuuta (Pulaar)
              </h3>
              <p className="text-xs sm:text-sm text-[#53635C] dark:text-[#9DB2A8]">
                Le cycle traditionnel des saisons peules rythmant les pluies, les récoltes, la fraîcheur et les pâturages.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SAHEL_PULAAR_SEASONS.map((s) => (
                <div
                  key={s.id}
                  className="overflow-hidden rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#D4B059]/40 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <WikimediaDocPhoto
                      query={s.wikimediaQuery}
                      fallbackQuery={s.wikimediaFallback}
                      alt={`${s.namePulaar} — ${s.nameFr}`}
                      className="h-40 w-full"
                    />
                    <div className="p-4 sm:p-5 space-y-2">
                      <div className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                        {s.periodFr}
                      </div>
                      <h4 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
                        {s.namePulaar}{' '}
                        <span className="font-normal text-xs text-[#53635C] dark:text-[#9DB2A8]">
                          {s.phonetic}
                        </span>
                      </h4>
                      <div className="text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                        {s.nameFr} · {s.nameEn}
                      </div>
                      <p className="text-xs sm:text-sm text-[#4A5A53] dark:text-[#B4C8BF] leading-relaxed">
                        {isFf ? s.noteFf : s.noteFr}
                      </p>
                    </div>
                  </div>
                  <div className="mx-4 sm:mx-5 mb-4 pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                    <SpeakButton
                      text={`${s.namePulaar}. ${s.noteFf}`}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      variantId={variantId}
                      billingToken={billingToken}
                      compact
                    />
                    <SpeechReaderBar
                      id={`sahel-${s.id}`}
                      text={`${s.namePulaar} : ${s.nameFr}. ${s.noteFr}`}
                      language="fr"
                      uiLanguage={uiLanguage}
                      compact
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. 7 JOURS DE LA SEMAINE ==================== */}
      {subTab === 'jours' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
              Les 7 jours de la semaine — Pulaar · Français · {activeTargetLabel}
            </h3>
            <SpeakButton
              text={WEEK_DAYS_MULTILINGUAL.map((d) => d.names.ff).join(', ')}
              textLanguage="ff"
              uiLanguage={uiLanguage}
              variantId={variantId}
              billingToken={billingToken}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {WEEK_DAYS_MULTILINGUAL.map((day, idx) => {
              const targetVal = getDayTargetValue(idx);
              return (
                <div
                  key={day.id}
                  className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8C5B2B] dark:text-[#E5C675] font-semibold tabular-nums">
                      <span>
                        0{day.order} · {day.names.fr} · {day.names.en}
                      </span>
                      <span className="font-normal text-[#53635C] dark:text-[#9DB2A8]">
                        {day.names.ar}
                      </span>
                    </div>
                    <div className="font-display text-2xl font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      {day.names.ff}{' '}
                      <span className="font-sans font-normal text-xs text-[#53635C] dark:text-[#9DB2A8]">
                        {day.phoneticPulaar}
                      </span>
                    </div>
                    <div
                      dir={activeTargetDir}
                      className="text-base font-bold text-[#1A2923] dark:text-[#FAF5EA] pt-1"
                    >
                      {targetVal}
                    </div>
                    <p className="text-xs text-[#4A5A53] dark:text-[#B4C8BF] leading-relaxed">
                      {isFf ? day.noteFf : day.noteFr}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                    <SpeakButton
                      text={`${day.names.ff}. ${day.names.fr}. ${targetVal}`}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      variantId={variantId}
                      billingToken={billingToken}
                      compact
                    />
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#53635C] dark:text-[#9DB2A8]">
                      <Volume2 className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#EED285]" />
                      <span>Charon</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 3. 12 MOIS DE L'ANNÉE ==================== */}
      {subTab === 'mois' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
              Les 12 mois de l’année — Pulaar · Français · {activeTargetLabel}
            </h3>
            <SpeakButton
              text={YEAR_MONTHS_MULTILINGUAL.map((m) => m.names.ff.split(' (')[0]).join(', ')}
              textLanguage="ff"
              uiLanguage={uiLanguage}
              variantId={variantId}
              billingToken={billingToken}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {YEAR_MONTHS_MULTILINGUAL.map((month, idx) => {
              const targetVal = getMonthTargetValue(idx);
              return (
                <div
                  key={month.id}
                  className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8C5B2B] dark:text-[#E5C675] font-semibold tabular-nums">
                      <span>
                        {String(month.order).padStart(2, '0')} · {month.names.fr} · {month.names.en}
                      </span>
                      <span className="font-normal text-[#53635C] dark:text-[#9DB2A8]">
                        {month.names.ar}
                      </span>
                    </div>
                    <div className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      {month.names.ff}
                    </div>
                    <div className="text-xs text-[#53635C] dark:text-[#9DB2A8]">
                      Prononciation Pulaar : {month.phoneticPulaar}
                    </div>
                    <div
                      dir={activeTargetDir}
                      className="text-base font-bold text-[#1A2923] dark:text-[#FAF5EA] pt-1"
                    >
                      {targetVal}
                    </div>
                    <p className="text-xs text-[#4A5A53] dark:text-[#B4C8BF] leading-relaxed">
                      {isFf ? month.noteFf : month.noteFr}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                    <SpeakButton
                      text={`${month.names.ff}. ${month.names.fr}. ${targetVal}`}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      variantId={variantId}
                      billingToken={billingToken}
                      compact
                    />
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#53635C] dark:text-[#9DB2A8]">
                      <Volume2 className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#EED285]" />
                      <span>Charon</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
