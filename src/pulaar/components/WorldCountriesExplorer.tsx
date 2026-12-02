// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  ExternalLink,
  Globe,
  Languages,
  Loader2,
  MapPin,
  Search,
  Shirt,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { COUNTRIES_ENTRIES, type KnowledgeArticle } from '../data/universalKnowledge';
import { getCountryTraditionalAttire } from '../data/worldTraditionalAttire';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import {
  CountryEmblematicPhoto,
  CountryPhotoGallery,
  getOfficialFlagUrl,
} from './CountryEmblematicMedia';
import { SpeechReaderBar } from './SpeechReaderBar';
import { PulaarDescriptionReader } from './PulaarDescriptionReader';
import { SadelCinematic } from './SadelCinematic';
import { HistoricalFulaniDescriptions } from './HistoricalFulaniDescriptions';
import { SpeakButton } from './VoiceControls';
import { DeepEncyclopediaTabs, buildCountryDeepProfile } from './DeepEncyclopediaSheet';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';
import { useAccessControl } from '../context/AccessControlContext';
import { PremiumLockedCard } from './AccessGateUI';
import type {
  PulaarVariantId,
  ResponseLanguage,
  TranslationLanguage,
  UILanguage,
} from '../types/pulaar';

export type WorldContinentFr = 'Afrique' | 'Europe' | 'Asie' | 'Amériques' | 'Océanie';

export interface WorldCountryCurrency {
  code: string;
  name: string;
  symbol: string;
}

export interface WorldCountryRecord {
  cca2: string;
  cca3: string;
  nameFr: string;
  nameOfficialFr: string;
  nameEn: string;
  nameNative: string;
  namePulaar: string | null;
  capitalFr: string;
  capitalEn: string;
  continent: WorldContinentFr;
  subregionFr: string;
  population: number | null;
  areaKm2: number | null;
  currencies: WorldCountryCurrency[];
  languages: string[];
  flagEmoji: string;
  flagPngUrl: string;
  flagSvgUrl: string;
  wikiTitleFr: string;
  regionalArtKey: 'djenne' | 'adamaoua' | 'lalibela' | 'oasis' | 'zimbabwe' | 'bridge' | 'sahel';
}

interface WorldCountrySummary {
  cca2: string;
  summaryFr: string;
  fullArticleParagraphs?: string[];
  descriptionFr: string;
  wikipediaUrl: string;
  photoUrl: string | null;
  photoCaption: string | null;
  flagAudioDescriptionFr: string;
  culturalTiesFr: string;
}

interface WorldCountriesExplorerProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  externalSearchQuery?: string;
  onOpenConverter?: () => void;
  onExploreCountryVillages?: (countryName: string) => void;
  onOpenSubscriptions?: () => void;
}

const CONTINENT_ORDER: WorldContinentFr[] = ['Afrique', 'Europe', 'Asie', 'Amériques', 'Océanie'];

const AFRICA_SUBREGIONS = [
  'Afrique de l’Ouest',
  'Afrique centrale',
  'Afrique de l’Est',
  'Afrique du Nord',
  'Afrique australe',
] as const;

const AMERICAS_SUBREGIONS = [
  'Amérique du Nord',
  'Amérique centrale',
  'Caraïbes',
  'Amérique du Sud',
] as const;

function normalizeSearch(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatNumberFr(n: number | null | undefined): string {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 'Non renseignée';
  return new Intl.NumberFormat('fr-FR').format(n);
}

function findCuratedArticleForCountry(country: WorldCountryRecord): KnowledgeArticle | null {
  const targetFr = normalizeSearch(country.nameFr);
  const targetEn = normalizeSearch(country.nameEn);
  return (
    COUNTRIES_ENTRIES.find((art) => {
      const t = normalizeSearch(art.titleFr);
      return t === targetFr || t === targetEn || t.includes(targetFr);
    }) || null
  );
}

export const WorldCountriesExplorer: React.FC<WorldCountriesExplorerProps> = ({
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  externalSearchQuery = '',
  onOpenConverter,
  onExploreCountryVillages,
  onOpenSubscriptions,
}) => {
  const isFf = uiLanguage === 'ff';
  const { canAccessDeepCountryEncyclopedia } = useAccessControl();

  const [countries, setCountries] = useState<WorldCountryRecord[]>([]);
  const [counts, setCounts] = useState<Record<WorldContinentFr, number>>({
    Afrique: 54,
    Europe: 44,
    Asie: 48,
    Amériques: 35,
    Océanie: 14,
  });
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');

  const [localQuery, setLocalQuery] = useState('');
  const [continentFilter, setContinentFilter] = useState<WorldContinentFr | 'tous'>('tous');
  const [subregionFilter, setSubregionFilter] = useState<string>('tous');
  const [browseAllCountries, setBrowseAllCountries] = useState(false);

  const [selectedCountry, setSelectedCountry] = useState<WorldCountryRecord | null>(null);
  const [summaryByCode, setSummaryByCode] = useState<Record<string, WorldCountrySummary>>({});
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Inline Translation state ("Traduire en Pulaar / dans ma langue")
  const [translateTarget, setTranslateTarget] = useState<TranslationLanguage>('pulaar');
  const [translating, setTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [translateError, setTranslateError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    fetch('/api/countries')
      .then((r) => {
        if (!r.ok) throw new Error('Impossible de charger les 195 pays du monde.');
        return r.json();
      })
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.countries)) {
          setCountries(data.countries);
        }
        if (data.counts) {
          setCounts(data.counts);
        }
      })
      .catch((err) => {
        if (!active) return;
        setListError(
          err instanceof Error ? err.message : 'Erreur lors du chargement des pays.'
        );
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const effectiveQuery = (localQuery || externalSearchQuery).trim();

  const filteredCountries = useMemo(() => {
    const q = normalizeSearch(effectiveQuery);
    return countries.filter((c) => {
      if (continentFilter !== 'tous' && c.continent !== continentFilter) return false;
      if (subregionFilter !== 'tous' && c.subregionFr !== subregionFilter) return false;
      if (!q) return true;
      const haystack = normalizeSearch(
        `${c.nameFr} ${c.nameOfficialFr} ${c.nameEn} ${c.nameNative} ${c.namePulaar || ''} ${c.capitalFr} ${c.capitalEn} ${c.continent} ${c.subregionFr} ${c.languages.join(' ')} ${c.currencies.map((cur) => `${cur.code} ${cur.name}`).join(' ')}`
      );
      return haystack.includes(q);
    });
  }, [countries, continentFilter, subregionFilter, effectiveQuery]);

  const subregionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of countries) {
      map[c.subregionFr] = (map[c.subregionFr] || 0) + 1;
    }
    return map;
  }, [countries]);

  const openCountrySheet = useCallback(
    async (country: WorldCountryRecord) => {
      setSelectedCountry(country);
      setTranslatedText('');
      setTranslateError('');
      if (summaryByCode[country.cca2]) return;
      setLoadingSummary(true);
      try {
        const resp = await fetch(`/api/countries/${encodeURIComponent(country.cca2)}/summary`);
        if (resp.ok) {
          const data = (await resp.json()) as WorldCountrySummary;
          setSummaryByCode((prev) => ({ ...prev, [country.cca2]: data }));
        }
      } catch {
        // Graceful fallback already built into UI
      } finally {
        setLoadingSummary(false);
      }
    },
    [summaryByCode]
  );

  // Auto-open exact country match when navigated directly from the universal Home search bar
  const autoOpenedQueryRef = React.useRef('');
  useEffect(() => {
    const q = normalizeSearch(externalSearchQuery);
    if (!q || countries.length === 0 || autoOpenedQueryRef.current === q) return;
    const exact = countries.find(
      (c) =>
        normalizeSearch(c.nameFr) === q ||
        normalizeSearch(c.nameEn) === q ||
        normalizeSearch(c.namePulaar || '') === q
    );
    if (exact) {
      autoOpenedQueryRef.current = q;
      void openCountrySheet(exact);
    }
  }, [externalSearchQuery, countries, openCountrySheet]);

  const handleTranslateCountrySummary = async () => {
    if (!selectedCountry || translating) return;
    const summary = summaryByCode[selectedCountry.cca2];
    const curated = findCuratedArticleForCountry(selectedCountry);
    const sourceText = [
      `${selectedCountry.nameFr} (${selectedCountry.subregionFr}), capitale : ${selectedCountry.capitalFr}.`,
      curated?.summaryFr || summary?.summaryFr || '',
      summary?.culturalTiesFr || '',
    ]
      .filter(Boolean)
      .join(' ')
      .slice(0, 1400);

    setTranslating(true);
    setTranslateError('');
    setTranslatedText('');
    try {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
          ...getOwnerAdminHeaders(),
        },
        body: JSON.stringify({
          text: sourceText,
          sourceLang: 'fr',
          targetLang: translateTarget,
          variantId,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        translation?: string;
        error?: string;
      };
      if (!resp.ok || !data.translation) {
        throw new Error(
          data.error || 'La traduction est momentanément indisponible. Veuillez réessayer.'
        );
      }
      setTranslatedText(data.translation);
    } catch (err) {
      setTranslateError(
        err instanceof Error ? err.message : 'Erreur lors de la traduction.'
      );
    } finally {
      setTranslating(false);
    }
  };

  // =========================================================================
  // DETAILED ACCESSIBLE COUNTRY SHEET
  // =========================================================================
  if (selectedCountry) {
    const summary = summaryByCode[selectedCountry.cca2];
    const curated = findCuratedArticleForCountry(selectedCountry);
    const hdFlagUrl = `https://flagcdn.com/w640/${selectedCountry.cca2.toLowerCase()}.png`;
    const primaryCurrency = selectedCountry.currencies[0] || null;
    const fullSpeechText = [
      `${selectedCountry.nameFr}${selectedCountry.namePulaar ? `, appelé ${selectedCountry.namePulaar} en Pulaar` : ''}.`,
      `Continent : ${selectedCountry.continent}, région : ${selectedCountry.subregionFr}.`,
      `Capitale : ${selectedCountry.capitalFr}.`,
      selectedCountry.population
        ? `Population : environ ${formatNumberFr(selectedCountry.population)} habitants.`
        : '',
      primaryCurrency
        ? `Devise officielle : ${primaryCurrency.name} (${primaryCurrency.code}).`
        : '',
      selectedCountry.languages.length > 0
        ? `Langues : ${selectedCountry.languages.join(', ')}.`
        : '',
      summary?.flagAudioDescriptionFr || '',
      curated?.summaryFr || summary?.summaryFr || '',
      curated ? curated.bodyParagraphsFr.join(' ') : '',
      summary?.culturalTiesFr || '',
    ]
      .filter(Boolean)
      .join(' ');

    const targetSpeechLang: ResponseLanguage =
      translateTarget === 'pulaar' ? 'ff' : (translateTarget as ResponseLanguage);

    return (
      <article className="rounded-2xl overflow-hidden bg-white dark:bg-[#102A20] border border-[#DFC996] dark:border-[#D4B059]/35 shadow-sm space-y-6">
        {/* Real Emblematic Photographic Header (Wikipedia / Wikimedia + Regional Photo Fallback) & Official HD Flag */}
        <div className="relative min-h-[250px] sm:min-h-[310px] flex flex-col justify-between p-5 sm:p-7 text-[#FAF5EA] bg-[#0B1F17] overflow-hidden">
          <div className="absolute inset-0">
            <CountryEmblematicPhoto
              country={selectedCountry}
              overrideUrl={summary?.photoUrl}
              alt={summary?.photoCaption || `Photographie emblématique de ${selectedCountry.nameFr}`}
              className="w-full h-full object-cover object-center"
              eager
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#061A13]/95 via-[#0B1F17]/55 to-[#0B1F17]/28"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedCountry(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#06261C]/80 hover:bg-[#0D3B2E] border border-[#D4B059]/45 text-xs font-semibold text-[#FAF5EA] min-h-[40px] backdrop-blur-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{isFf ? 'Rutto to leyɗeele 195' : 'Retour aux 195 pays'}</span>
            </button>

            <span className="px-3 py-1.5 rounded-xl bg-[#06261C]/80 border border-[#D4B059]/40 text-[11px] font-semibold text-[#EED285] backdrop-blur-xs">
              {selectedCountry.continent} · {selectedCountry.subregionFr}
            </span>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-12">
            <div className="flex items-end gap-4">
              <div className="relative w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl border-2 border-[#EED285]/85 shadow-md shrink-0 overflow-hidden bg-[#0D3B2E] flex items-center justify-center">
                <span className="text-3xl select-none" aria-hidden="true">
                  {selectedCountry.flagEmoji}
                </span>
                <img
                  src={hdFlagUrl}
                  alt={summary?.flagAudioDescriptionFr || `Drapeau officiel de ${selectedCountry.nameFr}`}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF5EA] leading-tight">
                  {selectedCountry.nameFr}
                  {selectedCountry.namePulaar && (
                    <span className="font-normal text-lg sm:text-2xl text-[#EED285] ms-2">
                      · {selectedCountry.namePulaar}
                    </span>
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[#E2ECE7]">
                  {selectedCountry.nameOfficialFr}
                  {selectedCountry.nameNative && selectedCountry.nameNative !== selectedCountry.nameFr
                    ? ` · ${selectedCountry.nameNative}`
                    : ''}
                </p>
              </div>
            </div>

            {summary?.photoCaption && (
              <p className="text-[11px] text-[#FAF5EA]/78 max-w-xs sm:text-right">
                {summary.photoCaption}
              </p>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-7 pb-7 space-y-6">
          <PulaarDescriptionReader text={fullSpeechText} uiLanguage={uiLanguage} variantId={variantId} />
          {/* Audio Reading Bar ("Écouter la fiche") + Accessible Flag Audio Description */}
          <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285] flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>{isFf ? 'Heɗo ngoo deftere leydi' : 'Écouter la fiche complète'}</span>
                </div>
                <p className="text-[11px] text-[#53635C] dark:text-[#9DB2A8]">
                  Lecture vocale naturelle incluant la description du drapeau pour les personnes aveugles et malvoyantes.
                </p>
              </div>
              <SpeechReaderBar
                id={`country-full-${selectedCountry.cca2}`}
                text={fullSpeechText}
                language="fr"
                uiLanguage={uiLanguage}
              />
            </div>

            {/* Dedicated Flag Visual & Audio Description */}
            <div className="pt-2.5 border-t border-[#E6DFD1] dark:border-[#213B31] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#2D3E37] dark:text-[#D5DFDA] leading-relaxed">
                <strong className="text-[#8C5B2B] dark:text-[#E5C675]">Description du drapeau : </strong>
                {summary?.flagAudioDescriptionFr ||
                  `Drapeau officiel de ${selectedCountry.nameFr}, État souverain de ${selectedCountry.subregionFr}.`}
              </p>
              <SpeechReaderBar
                id={`country-flag-${selectedCountry.cca2}`}
                text={
                  summary?.flagAudioDescriptionFr ||
                  `Drapeau officiel de ${selectedCountry.nameFr}.`
                }
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>
          </div>

          {/* Key Facts Grid */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-3.5">
              <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                Capitale
              </dt>
              <dd className="text-sm font-semibold text-[#16231E] dark:text-[#F5F1E8] mt-0.5">
                {selectedCountry.capitalFr}
              </dd>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-3.5">
              <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                Population (Banque mondiale / ONU)
              </dt>
              <dd className="text-sm font-semibold text-[#16231E] dark:text-[#F5F1E8] mt-0.5 tabular-nums">
                {formatNumberFr(selectedCountry.population)} habitants
              </dd>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-3.5">
              <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                Superficie
              </dt>
              <dd className="text-sm font-semibold text-[#16231E] dark:text-[#F5F1E8] mt-0.5 tabular-nums">
                {selectedCountry.areaKm2
                  ? `${formatNumberFr(selectedCountry.areaKm2)} km²`
                  : 'Non renseignée'}
              </dd>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-3.5 sm:col-span-2 lg:col-span-2">
              <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                Langues officielles & parlées
              </dt>
              <dd className="text-sm font-semibold text-[#16231E] dark:text-[#F5F1E8] mt-0.5">
                {selectedCountry.languages.length > 0
                  ? selectedCountry.languages.join(' · ')
                  : 'Non renseignées'}
              </dd>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D4B059]/55 p-3.5 flex flex-col justify-between gap-2">
              <div>
                <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                  Devise officielle
                </dt>
                <dd className="text-sm font-semibold text-[#16231E] dark:text-[#F5F1E8] mt-0.5">
                  {selectedCountry.currencies.length > 0
                    ? selectedCountry.currencies
                        .map((cur) => `${cur.name} (${cur.code}${cur.symbol && cur.symbol !== cur.code ? ` · ${cur.symbol}` : ''})`)
                        .join(', ')
                    : 'Non renseignée'}
                </dd>
              </div>
              {onOpenConverter && (
                <button
                  type="button"
                  onClick={onOpenConverter}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285] hover:underline pt-1"
                >
                  <Calculator className="w-3.5 h-3.5 shrink-0" />
                  <span>Convertir & rendre la monnaie</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          </dl>

          {/* History, Culture & Traditions */}
          <div className="space-y-4">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
              Histoire, culture & repères authentiques
            </h3>

            {loadingSummary && !summary && (
              <div className="flex items-center gap-2 text-xs text-[#53635C] dark:text-[#9DB2A8] py-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#B8923A]" />
                <span>Chargement de la fiche encyclopédique et de la photo panoramique…</span>
              </div>
            )}

            <div className="space-y-3 text-sm sm:text-base text-[#22322B] dark:text-[#E7E3D8] leading-relaxed max-w-3xl">
              {curated && (
                <>
                  <p className="font-medium text-[#0D3B2E] dark:text-[#F3EFE6]">
                    {curated.summaryFr}
                  </p>
                  {curated.bodyParagraphsFr.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </>
              )}

              {summary?.summaryFr && (
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4 sm:p-5 space-y-3">
                  {(summary.fullArticleParagraphs && summary.fullArticleParagraphs.length > 0
                    ? summary.fullArticleParagraphs
                    : [summary.summaryFr]
                  ).map((para, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? 'text-sm sm:text-[15px] font-medium text-[#0D3B2E] dark:text-[#FAF5EA] leading-relaxed'
                          : 'text-sm leading-relaxed'
                      }
                    >
                      {para}
                    </p>
                  ))}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6DFD1]/70 dark:border-[#244237] text-[11px] text-[#53635C] dark:text-[#9DB2A8]">
                    <span>Encyclopédie en direct : Wikipédia & Wikimedia Commons</span>
                    <a
                      href={summary.wikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0D3B2E] dark:text-[#EED285] hover:underline"
                    >
                      <span>Lire l’article complet sur Wikipédia</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Traditional National Attire Registry (All 195 UN Countries) */}
          {(() => {
            const attire = getCountryTraditionalAttire({
              cca2: selectedCountry.cca2,
              nameFr: selectedCountry.nameFr,
              nameEn: selectedCountry.nameEn,
              continent: selectedCountry.continent,
              subregionFr: selectedCountry.subregionFr,
            });
            const attireReadFr = `Tenue traditionnelle de ${selectedCountry.nameFr} : ${attire.nameFr}. Matières et pièces : ${attire.garmentsFr}. ${attire.descriptionFr} Occasions : ${attire.occasionsFr}.`;
            const attireReadFf = `${attire.namePulaar}. ${attire.descriptionFf}`;

            return (
              <section
                aria-label={`Tenue traditionnelle de ${selectedCountry.nameFr}`}
                className="rounded-2xl overflow-hidden bg-[#FAF5EA] dark:bg-[#11261E] border border-[#DFC996] dark:border-[#D4B059]/45 shadow-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-5 relative min-h-[220px] bg-[#06261C]">
                    <WikimediaDocPhoto
                      query={attire.wikimediaQuery}
                      fallbackQuery={attire.wikimediaFallback}
                      alt={`Tenue traditionnelle de ${selectedCountry.nameFr} — ${attire.nameFr}`}
                      className="w-full h-full min-h-[220px]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#051B14]/80 via-transparent to-transparent"
                    />
                    <div className="absolute bottom-3 inset-x-3 text-[11px] font-semibold text-[#EED285]">
                      {selectedCountry.flagEmoji} {selectedCountry.nameFr} · Tenue traditionnelle répertoriée
                    </div>
                  </div>

                  <div className="md:col-span-7 p-5 sm:p-6 space-y-3.5 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#8C5B2B] dark:text-[#EED285]">
                        <Shirt className="w-4 h-4 shrink-0" />
                        <span>
                          {uiLanguage === 'ff'
                            ? 'Comci Aada Leydi ndii'
                            : 'Tenue traditionnelle répertoriée'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA] leading-snug">
                          {attire.nameFr}
                        </h3>
                        <p className="font-display italic text-base text-[#8C5B2B] dark:text-[#F4DA8E]">
                          Pulaar : {attire.namePulaar}
                        </p>
                      </div>

                      <div className="text-xs text-[#4A5A53] dark:text-[#B4C8BF] leading-relaxed">
                        <strong className="text-[#0D3B2E] dark:text-[#FAF5EA]">
                          Tissus & pièces :
                        </strong>{' '}
                        {attire.garmentsFr}
                        <span aria-hidden="true"> · </span>
                        <strong className="text-[#0D3B2E] dark:text-[#FAF5EA]">
                          Occasions :
                        </strong>{' '}
                        {attire.occasionsFr}
                      </div>

                      <p className="text-sm text-[#1F2F28] dark:text-[#E8E4D9] leading-relaxed">
                        {attire.descriptionFr}
                      </p>
                      <p className="text-xs sm:text-sm italic text-[#53635C] dark:text-[#C5D5CD] leading-relaxed">
                        {attire.descriptionFf}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E6DFD1] dark:border-[#244237] flex flex-wrap items-center gap-2.5">
                      <SpeakButton
                        text={attireReadFf}
                        textLanguage="ff"
                        uiLanguage={uiLanguage}
                        variantId={variantId}
                        billingToken={billingToken}
                      />
                      <SpeechReaderBar
                        id={`attire-${selectedCountry.cca2}`}
                        text={attireReadFr}
                        language="fr"
                        uiLanguage={uiLanguage}
                        compact
                      />
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* Always-Visible Multi-Photo Documentary Gallery for EVERY Country (Wikipedia & Wikimedia Commons) */}
          <CountryPhotoGallery
            country={selectedCountry}
            leadPhotoUrl={summary?.photoUrl}
            leadPhotoCaption={summary?.photoCaption}
            uiLanguage={uiLanguage}
            variantId={variantId}
            billingToken={billingToken}
          />

          {/* 5 Deep Structured Encyclopedic Tabs + Offline Save (Premium) */}
          {canAccessDeepCountryEncyclopedia ? (
            <DeepEncyclopediaTabs
              data={buildCountryDeepProfile({
                cca2: selectedCountry.cca2,
                nameFr: selectedCountry.nameFr,
                nameEn: selectedCountry.nameEn,
                namePulaar: selectedCountry.namePulaar,
                capitalFr: selectedCountry.capitalFr,
                continent: selectedCountry.continent,
                subregionFr: selectedCountry.subregionFr,
                languages: selectedCountry.languages,
                currenciesText: selectedCountry.currencies
                  .map((c) => `${c.name} (${c.code})`)
                  .join(', '),
                curatedParagraphs: curated ? [curated.summaryFr, ...curated.bodyParagraphsFr] : [],
                wikiSummary: summary?.summaryFr,
              })}
              uiLanguage={uiLanguage}
              variantId={variantId}
              billingToken={billingToken}
              onOpenSubscriptions={onOpenSubscriptions}
              defaultTab="histoire"
            />
          ) : (
            <PremiumLockedCard
              title={`Dossier approfondi 5 volets de ${selectedCountry.nameFr} & mode hors-ligne`}
              description="Accédez aux 5 volets complets (Histoire approfondie, Langues & Dialectes parlés, Savoir-faire & Gastronomie, Proverbes locaux) et à la sauvegarde hors-ligne avec l’Accès Intégral Illimité (29,90 € / mois)."
            />
          )}

          {/* Cultural & Linguistic Ties with Africa & the World */}
          {summary?.culturalTiesFr && (
            <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
                Ponts culturels & linguistiques avec l’Afrique et le monde
              </div>
              <p className="text-xs sm:text-sm text-[#FAF5EA]/90 leading-relaxed">
                {summary.culturalTiesFr}
              </p>
              {onExploreCountryVillages && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onExploreCountryVillages(selectedCountry.capitalFr !== 'Non renseignée' ? selectedCountry.capitalFr : selectedCountry.nameFr)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-semibold min-h-[38px]"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>Explorer les villes & villages de {selectedCountry.nameFr}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Translate to Pulaar / User's Language + Listen with Intact Pulaar Voice */}
          <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D4B059]/45 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#0D3B2E] dark:text-[#EED285] flex items-center gap-2">
                  <Languages className="w-4 h-4 shrink-0" />
                  <span>Traduire cette fiche en Pulaar ou dans ma langue</span>
                </div>
                <p className="text-xs text-[#53635C] dark:text-[#9DB2A8]">
                  Découvrez {selectedCountry.nameFr} dans votre propre langue et écoutez la traduction à voix haute.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={translateTarget}
                  onChange={(e) => {
                    setTranslateTarget(e.target.value as TranslationLanguage);
                    setTranslatedText('');
                    setTranslateError('');
                  }}
                  aria-label="Choisir la langue de traduction"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0E201A] border border-[#D9CEB8] dark:border-[#244237] text-xs font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] min-h-[40px]"
                >
                  <option value="pulaar">Pulaar / Pular / Fulfulde</option>
                  <option value="en">English</option>
                  <option value="ar">العربية (Arabe)</option>
                  <option value="zh">中文 (Chinois)</option>
                  <option value="ru">Русский (Russe)</option>
                  <option value="fr">Français simplifié</option>
                </select>

                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void handleTranslateCountrySummary()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[40px] hover:brightness-105 disabled:opacity-50 transition-all"
                >
                  {translating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {translating
                      ? 'Traduction en cours…'
                      : translateTarget === 'pulaar'
                      ? 'Traduire en Pulaar'
                      : 'Traduire dans ma langue'}
                  </span>
                </button>
              </div>
            </div>

            {translateError && (
              <p className="text-xs text-red-700 dark:text-red-300">{translateError}</p>
            )}

            {translatedText && (
              <div className="rounded-xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 space-y-3">
                <p
                  dir={translateTarget === 'ar' ? 'rtl' : 'ltr'}
                  className="text-sm text-[#16231E] dark:text-[#F5EFE2] leading-relaxed whitespace-pre-line"
                >
                  {translatedText}
                </p>
                <div className="pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C] flex flex-wrap items-center gap-2">
                  <SpeakButton
                    text={translatedText}
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    textLanguage={targetSpeechLang}
                    billingToken={billingToken}
                    compact
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  // =========================================================================
  // ALL 195 COUNTRIES WORLD EXPLORER GRID (ZERO TRUNCATION — REAL PHOTOS + FLAGS)
  // =========================================================================
  const subregionsToShow =
    continentFilter === 'Afrique'
      ? AFRICA_SUBREGIONS
      : continentFilter === 'Amériques'
      ? AMERICAS_SUBREGIONS
      : null;

  const shouldShowCountryGrid =
    effectiveQuery.length > 0 || continentFilter !== 'tous' || browseAllCountries;

  return (
    <div className="space-y-5">
      <SadelCinematic uiLanguage={uiLanguage} globe />
      <HistoricalFulaniDescriptions uiLanguage={uiLanguage} />
      {/* Pure, Breathing Search-First Panel for the 195 UN Countries */}
      <div className="rounded-3xl bg-white dark:bg-[#102A20] border border-[#DFC996]/70 dark:border-[#1F4435] p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-[#9A7426] dark:text-[#EED285] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder={
                isFf
                  ? 'Winndu innde leydi (Senegaal, Gine, Mali, Farayse, Sapoŋ…)'
                  : 'Tapez un pays parmi les 195 (Sénégal, Guinée, Maroc, Japon, Brésil, capitale ou langue…)'
              }
              aria-label="Rechercher parmi les 195 pays du monde"
              className="w-full ps-12 pe-12 py-3 rounded-2xl bg-[#FAF5EA] dark:bg-[#0B1F17] border border-[#D9CEB8] dark:border-[#244D3D] text-sm sm:text-base text-[#16231E] dark:text-[#F5EFE2] placeholder:text-[#66756F] dark:placeholder:text-[#A9C0B5] focus:outline-none focus:ring-2 focus:ring-[#D4B059] min-h-[50px]"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery('')}
                aria-label="Effacer la recherche"
                className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-[#53635C] hover:text-[#0D3B2E] dark:text-[#A9C0B5] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#EED285] tabular-nums shrink-0">
            {shouldShowCountryGrid
              ? `${filteredCountries.length} / ${countries.length || 195} pays`
              : `${countries.length || 195} pays prêts`}
          </div>
        </div>

        {/* Continent Filter Buttons (44px+ touch targets) */}
        <div
          role="tablist"
          aria-label="Explorer les pays par continent"
          className="flex flex-wrap items-center gap-2"
        >
          {CONTINENT_ORDER.map((cont) => (
            <button
              key={cont}
              type="button"
              role="tab"
              aria-selected={continentFilter === cont}
              onClick={() => {
                setContinentFilter(cont);
                setSubregionFilter('tous');
                setBrowseAllCountries(true);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] border transition-colors ${
                continentFilter === cont
                  ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#0B1F17] dark:border-[#D4B059]'
                  : 'bg-[#FAF5EA] dark:bg-[#0B1F17] text-[#3D4C46] dark:text-[#C5D8CE] border-[#E6DFD1] dark:border-[#244D3D] hover:border-[#D4B059]'
              }`}
            >
              {cont} ({counts[cont] ?? 0})
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              if (browseAllCountries && continentFilter === 'tous') {
                setBrowseAllCountries(false);
              } else {
                setContinentFilter('tous');
                setSubregionFilter('tous');
                setBrowseAllCountries(true);
              }
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] border transition-colors ${
              browseAllCountries && continentFilter === 'tous'
                ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#0B1F17] dark:border-[#D4B059]'
                : 'bg-white dark:bg-[#0B1F17] text-[#0D3B2E] dark:text-[#EED285] border-[#D4B059]/55 hover:border-[#D4B059]'
            }`}
          >
            {browseAllCountries && continentFilter === 'tous'
              ? 'Masquer la liste complète'
              : `Afficher les ${countries.length || 195} pays`}
          </button>
        </div>

        {/* Regional Sub-filters for Africa & Americas */}
        {subregionsToShow && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFE5D1] dark:border-[#1F4435]">
            <button
              type="button"
              onClick={() => setSubregionFilter('tous')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[40px] border transition-colors ${
                subregionFilter === 'tous'
                  ? 'bg-[#D4B059] text-[#0B1F17] border-[#D4B059]'
                  : 'bg-white dark:bg-[#0B1F17] text-[#44544D] dark:text-[#C5D8CE] border-[#E6DFD1] dark:border-[#244D3D] hover:border-[#D4B059]/60'
              }`}
            >
              Toutes les régions ({counts[continentFilter as WorldContinentFr] ?? 0})
            </button>
            {subregionsToShow.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubregionFilter(sub)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[40px] border transition-colors ${
                  subregionFilter === sub
                    ? 'bg-[#D4B059] text-[#0B1F17] border-[#D4B059]'
                    : 'bg-white dark:bg-[#0B1F17] text-[#44544D] dark:text-[#C5D8CE] border-[#E6DFD1] dark:border-[#244D3D] hover:border-[#D4B059]/60'
                }`}
              >
                {sub} {subregionCounts[sub] ? `(${subregionCounts[sub]})` : ''}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Serene Breathing Prompt when no search/continent filter is active yet */}
      {!loadingList && !listError && !shouldShowCountryGrid && (
        <div className="rounded-3xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/40 p-6 sm:p-8 text-center space-y-4">
          <Globe className="w-8 h-8 text-[#EED285] mx-auto" />
          <div className="space-y-1.5 max-w-xl mx-auto">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
              {isFf
                ? '195 Leyɗeele Aduna — Yiylo leydi kala e hojom gooto'
                : 'Les 195 pays du monde à portée de recherche'}
            </h3>
            <p className="text-sm text-[#FAF5EA]/82 leading-relaxed">
              {isFf
                ? 'Winndu innde leydi dow walla cuɓo duunde ngam yiytude raayo, nate HD, daartol e Pulaar.'
                : 'Tapez le nom d’un pays ci-dessus ou choisissez un continent pour ouvrir sa fiche complète, ses photos HD et sa lecture vocale.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {['Sénégal', 'Guinée', 'Mali', 'Mauritanie', 'Cameroun', 'Maroc', 'France', 'Japon'].map(
              (quickName) => (
                <button
                  key={quickName}
                  type="button"
                  onClick={() => {
                    const found = countries.find(
                      (c) => normalizeSearch(c.nameFr) === normalizeSearch(quickName)
                    );
                    if (found) {
                      void openCountrySheet(found);
                    } else {
                      setLocalQuery(quickName);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#0D3B2E] hover:bg-[#155140] border border-[#D4B059]/40 text-xs sm:text-sm font-semibold text-[#F4DA8E] min-h-[44px] transition-colors"
                >
                  {quickName}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {loadingList && (
        <div className="flex items-center justify-center gap-2.5 py-10 text-sm text-[#0D3B2E] dark:text-[#EED285]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Préparation de l’atlas des 195 pays…</span>
        </div>
      )}

      {listError && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-4 text-sm text-red-800 dark:text-red-200">
          {listError}
        </div>
      )}

      {!loadingList && !listError && shouldShowCountryGrid && filteredCountries.length === 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#102A20] border border-[#E6DFD1] dark:border-[#1F4435] p-8 text-center space-y-2">
          <Globe className="w-8 h-8 text-[#D4B059] mx-auto" />
          <p className="text-base font-semibold text-[#0D3B2E] dark:text-[#F5EFE2]">
            Aucun pays trouvé pour « {effectiveQuery} ».
          </p>
          <p className="text-sm text-[#53635C] dark:text-[#A9C0B5]">
            Essayez un nom en français, anglais ou pulaar, une capitale ou une langue parlée.
          </p>
        </div>
      )}

      {/* Clean Photographic Country Cards Grid — Only rendered when user searches or selects a continent */}
      {!loadingList && shouldShowCountryGrid && filteredCountries.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredCountries.map((country) => {
            const flagHdUrl = getOfficialFlagUrl(country.cca2);
            return (
              <button
                key={country.cca2}
                type="button"
                onClick={() => void openCountrySheet(country)}
                aria-label={`${country.nameFr}${country.namePulaar ? ` (${country.namePulaar})` : ''}`}
                className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0B1F17] border border-[#E6DFD1]/80 dark:border-[#1F4435] hover:border-[#D4B059] text-start transition-all group shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B059]"
              >
                <CountryEmblematicPhoto
                  country={country}
                  alt={`Photographie emblématique de ${country.nameFr}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#051811]/92 via-[#082218]/25 to-[#061A13]/15"
                />

                {/* Official HD Flag */}
                <div className="absolute top-2.5 start-2.5">
                  <div className="relative w-[54px] h-[36px] sm:w-[62px] sm:h-[40px] rounded-md overflow-hidden border border-[#EED285]/85 shadow-md bg-[#0B1F17] flex items-center justify-center shrink-0">
                    <span className="text-xl select-none" aria-hidden="true">
                      {country.flagEmoji}
                    </span>
                    <img
                      src={flagHdUrl}
                      alt={`Drapeau officiel de ${country.nameFr}`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Country Name ONLY */}
                <div className="absolute bottom-2.5 inset-x-3">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#FAF5EA] leading-snug group-hover:text-[#EED285] transition-colors drop-shadow-xs">
                    {country.nameFr}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
