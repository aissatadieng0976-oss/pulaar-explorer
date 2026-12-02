import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  History,
  Languages,
  Loader2,
  Maximize2,
  MessageSquare,
  Sparkles,
  Subtitles,
  Volume2,
  X,
} from 'lucide-react';
import {
  fetchLiveEncyclopediaArticle,
  fetchLivePulaarExplanation,
  type LiveEncyclopediaArticle,
  type LivePulaarExplanation,
} from '../lib/liveEncyclopedia';
import { SpeakButton } from './VoiceControls';
import { SpeechReaderBar } from './SpeechReaderBar';
import { useTheme } from '../context/ThemeContext';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface LiveEncyclopediaViewerProps {
  query: string;
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  onBack: () => void;
  onSearchTopic: (topic: string) => void;
  onAskInChat?: (topic: string) => void;
}

export const LiveEncyclopediaViewer: React.FC<LiveEncyclopediaViewerProps> = ({
  query,
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  onBack,
  onSearchTopic,
  onAskInChat,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const { deafVisualSignMode, blindVoiceMode } = useTheme();

  const [article, setArticle] = useState<LiveEncyclopediaArticle | null>(null);
  const [pulaarData, setPulaarData] = useState<LivePulaarExplanation | null>(null);
  const [loadingWiki, setLoadingWiki] = useState(true);
  const [loadingPulaar, setLoadingPulaar] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(deafVisualSignMode);
  const [subtitleLang, setSubtitleLang] = useState<'localized' | 'ff'>(isFf ? 'ff' : 'localized');

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (deafVisualSignMode) {
      setShowSubtitles(true);
    }
  }, [deafVisualSignMode]);

  // Fire Wikipedia/Wikimedia HD photos AND ultra-fast Gemini structured Pulaar/Multilingual explanation IN PARALLEL (< 2s)
  useEffect(() => {
    let active = true;
    setLoadingWiki(true);
    setLoadingPulaar(true);
    setArticle(null);
    setPulaarData(null);
    setLightboxIdx(null);
    setFailedPhotos({});

    void fetchLiveEncyclopediaArticle(query)
      .then((res) => {
        if (!active) return;
        if (res && (res.summary || res.photos.length > 0)) {
          setArticle(res);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingWiki(false);
      });

    void fetchLivePulaarExplanation({
      title: query,
      variantId,
      uiLanguage,
    })
      .then((pul) => {
        if (active && pul) {
          setPulaarData(pul);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingPulaar(false);
      });

    return () => {
      active = false;
    };
  }, [query, variantId, uiLanguage]);

  const isInitialLoading = loadingWiki && loadingPulaar && !article && !pulaarData;
  const nothingFound = !loadingWiki && !loadingPulaar && !article && !pulaarData;

  const visiblePhotos = (article?.photos || []).filter((p) => !failedPhotos[p.id]);
  const activeLightbox = lightboxIdx !== null ? visiblePhotos[lightboxIdx] || null : null;

  const displayTitle = pulaarData?.titleLocalized || article?.resolvedTitle || query;
  const displayPulaarTitle = pulaarData?.titlePulaar || '';

  const fullLocalizedSpeechText = useMemo(() => {
    if (pulaarData?.spokenLocalized) return pulaarData.spokenLocalized.slice(0, 3200);
    if (article) {
      return [
        article.resolvedTitle,
        article.description,
        ...article.paragraphs.slice(0, 3),
      ]
        .filter(Boolean)
        .join('. ')
        .slice(0, 3200);
    }
    return '';
  }, [article, pulaarData]);

  const subtitleText =
    subtitleLang === 'ff'
      ? pulaarData?.spokenPulaar || pulaarData?.paragraphsPulaar?.join(' ') || fullLocalizedSpeechText
      : fullLocalizedSpeechText || pulaarData?.spokenPulaar || '';

  const facetCards = useMemo(() => {
    const f = pulaarData?.facets;
    if (!f) return [];
    return [
      {
        key: 'histoire',
        title: isFf ? 'Daartol' : isEn ? 'History' : 'Histoire',
        body: f.histoire,
        icon: History,
      },
      {
        key: 'culture',
        title: isFf ? 'Pinal & Neɗɗaagu' : isEn ? 'Culture' : 'Culture',
        body: f.culture,
        icon: Sparkles,
      },
      {
        key: 'langues',
        title: isFf
          ? 'Ɗemɗe & Calɗi Pulaar'
          : isEn
          ? 'Local Languages & Fulani Variants'
          : 'Langues locales & variantes peules',
        body: f.languesVariantes,
        icon: Languages,
      },
      {
        key: 'savoirFaire',
        title: isFf ? 'Karallaagal & Golle' : isEn ? 'Craft & Expertise' : 'Savoir-faire',
        body: f.savoirFaire,
        icon: Briefcase,
      },
    ].filter((c) => c.body && c.body.trim().length > 0);
  }, [pulaarData, isFf, isEn]);

  return (
    <article className="rounded-[26px] overflow-hidden bg-white dark:bg-[#0B1E17] border border-[#DFC996] dark:border-[#D4B059]/40 shadow-sm">
      {/* Top Accessible Action Bar (min 44px touch targets) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3 bg-[#06261C] text-[#FAF5EA] border-b border-[#D4B059]/30">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0D3B2E] hover:bg-[#144D3C] border border-[#D4B059]/35 text-xs sm:text-sm font-semibold text-[#EED285] min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180 shrink-0" />
          <span>{isFf ? 'Rutto to njiylawu' : isEn ? 'Back to search' : 'Nouvelle recherche'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSubtitles((prev) => !prev)}
            aria-pressed={showSubtitles}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[44px] border transition-colors ${
              showSubtitles
                ? 'bg-[#EED285] text-[#06261C] border-[#EED285]'
                : 'bg-[#0D3B2E] text-[#FAF5EA] border-[#D4B059]/35 hover:border-[#EED285]'
            }`}
          >
            <Subtitles className="w-4 h-4 shrink-0" />
            <span>{isFf ? 'Binndi les' : isEn ? 'Subtitles' : 'Sous-titres'}</span>
          </button>
        </div>
      </div>

      {/* Fast Initial Loading State */}
      {isInitialLoading && (
        <div className="p-8 sm:p-14 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#06261C] border border-[#D4B059]/50 flex items-center justify-center text-[#EED285]">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <h2 className="font-display text-2xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
              {isFf ? `Njiylawu : « ${query} »…` : `Recherche instantanée : « ${query} »…`}
            </h2>
            <p className="text-sm text-[#53635C] dark:text-[#A9C0B5]">
              {isFf
                ? 'Nana heblo faamnagol e Pulaar, daartol, pinal e nate HD goongaaje…'
                : 'Préparation de l’explication en Pulaar et dans votre langue, des photos HD et de la voix Charon…'}
            </p>
          </div>
        </div>
      )}

      {/* Fallback when neither API returned content */}
      {nothingFound && (
        <div className="p-8 sm:p-12 text-center space-y-4">
          <p className="text-base text-[#283932] dark:text-[#DCE6E0] max-w-lg mx-auto leading-relaxed">
            {isFf
              ? `Alaa kabaaru yiytaa e « ${query} » sahaa oo. Eto konngol goɗngol walla naamno e Yeewtidde.`
              : `Aucun résultat immédiat pour « ${query} ». Essayez un autre mot-clé ou posez votre question directement dans Discuter.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {onAskInChat && (
              <button
                type="button"
                onClick={() => onAskInChat(query)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-sm font-bold min-h-[48px]"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{isFf ? 'Naamno e Yeewtidde' : 'Poser dans Discuter'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 rounded-xl border border-[#DFC996] dark:border-[#2A493D] text-sm font-semibold text-[#0D3B2E] dark:text-[#EED285] min-h-[48px]"
            >
              {isFf ? 'Rutto' : 'Retour'}
            </button>
          </div>
        </div>
      )}

      {/* Loaded Living Result (renders progressively as soon as EITHER Wikipedia OR Gemini Pulaar arrives) */}
      {!isInitialLoading && !nothingFound && (
        <div className="space-y-6">
          {/* Hero Live Photograph Banner (Real Wikimedia / Wikipedia HD Photo ONLY) */}
          <div className="relative min-h-[220px] sm:min-h-[300px] bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#041812] text-[#FAF5EA] flex flex-col justify-end p-5 sm:p-8 overflow-hidden">
            {article?.leadPhotoUrl && !failedPhotos['hero-lead'] && (
              <img
                src={article.leadPhotoUrl}
                alt={displayTitle}
                referrerPolicy="no-referrer"
                onError={() => setFailedPhotos((prev) => ({ ...prev, 'hero-lead': true }))}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#051B14]/96 via-[#06261C]/65 to-[#06261C]/25"
            />

            <div className="relative z-10 space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {article?.description ||
                    (isFf ? 'Ganndal aduna e Pulaar' : 'Encyclopédie Vivante Pulaagu')}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FAF5EA] leading-tight">
                {displayTitle}
              </h1>
              {displayPulaarTitle &&
                displayPulaarTitle.toLowerCase() !== displayTitle.toLowerCase() && (
                  <p className="font-display italic text-xl sm:text-2xl text-[#F4DA8E]">
                    {displayPulaarTitle}
                  </p>
                )}
            </div>
          </div>

          <div className="px-4 sm:px-8 pb-8 space-y-6">
            {/* Immediate Voice Reading Bar (Gemini Male Voice Charon) + High-Contrast Synchronized Subtitles */}
            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#10261E] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm sm:text-base font-bold text-[#0D3B2E] dark:text-[#EED285] flex items-center gap-2">
                    <Volume2 className="w-5 h-5 shrink-0" />
                    <span>
                      {isFf
                        ? 'Heɗo jooni e daande gorko Charon'
                        : isEn
                        ? 'Listen immediately (Gemini Charon male voice)'
                        : 'Lecture vocale immédiate (voix d’homme Charon)'}
                    </span>
                  </div>
                  {blindVoiceMode && (
                    <p className="text-xs font-semibold text-[#065F46] dark:text-[#6EE7B7]">
                      Mode Aveugle & Malvoyant actif — appuyez pour écouter en français ou en Pulaar.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {pulaarData?.spokenPulaar && (
                    <div
                      onClick={() => setSubtitleLang('ff')}
                      className="inline-flex items-center"
                    >
                      <SpeakButton
                        text={pulaarData.spokenPulaar}
                        uiLanguage={uiLanguage}
                        variantId={variantId}
                        textLanguage="ff"
                        billingToken={billingToken}
                      />
                    </div>
                  )}
                  {fullLocalizedSpeechText && (
                    <div
                      onClick={() => setSubtitleLang('localized')}
                      className="inline-flex items-center"
                    >
                      <SpeechReaderBar
                        id={`live-wiki-${displayTitle}`}
                        text={fullLocalizedSpeechText}
                        language={uiLanguage === 'ff' ? 'ff' : uiLanguage === 'en' ? 'en' : 'fr'}
                        uiLanguage={uiLanguage}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Synchronized Accessible Subtitles Box (High-Contrast, Large Legible Type) */}
              {showSubtitles && subtitleText && (
                <div
                  role="region"
                  aria-live="polite"
                  aria-label="Sous-titres synchronisés"
                  className="rounded-xl bg-[#041812] text-[#FFFDF7] border-2 border-[#EED285]/70 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#EED285]">
                    <span className="inline-flex items-center gap-1.5">
                      <Subtitles className="w-4 h-4 shrink-0" />
                      <span>
                        {subtitleLang === 'ff'
                          ? 'Sous-titres · Pulaar authentique'
                          : 'Sous-titres synchronisés · Lecture claire'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSubtitleLang('localized')}
                        className={`px-2.5 py-1 rounded-lg min-h-[34px] text-xs font-bold ${
                          subtitleLang === 'localized'
                            ? 'bg-[#EED285] text-[#06261C]'
                            : 'bg-[#0D3B2E] text-[#FAF5EA]'
                        }`}
                      >
                        {uiLanguage.toUpperCase()}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubtitleLang('ff')}
                        className={`px-2.5 py-1 rounded-lg min-h-[34px] text-xs font-bold ${
                          subtitleLang === 'ff'
                            ? 'bg-[#EED285] text-[#06261C]'
                            : 'bg-[#0D3B2E] text-[#FAF5EA]'
                        }`}
                      >
                        Pulaar
                      </button>
                    </div>
                  </div>
                  <p className="text-base sm:text-lg leading-relaxed tracking-wide font-medium">
                    {subtitleText}
                  </p>
                </div>
              )}
            </div>

            {/* 4 Deep Living Facets: Histoire · Culture · Langues locales & variantes peules · Savoir-faire */}
            {(pulaarData?.introLocalized || facetCards.length > 0) && (
              <section className="space-y-4">
                {pulaarData?.introLocalized && (
                  <p className="text-base sm:text-lg font-medium text-[#0D3B2E] dark:text-[#FAF5EA] leading-relaxed max-w-4xl">
                    {pulaarData.introLocalized}
                  </p>
                )}

                {facetCards.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {facetCards.map((facet) => {
                      const Icon = facet.icon;
                      return (
                        <div
                          key={facet.key}
                          className="rounded-2xl bg-[#FAF5EA] dark:bg-[#10261E] border border-[#E6DFD1] dark:border-[#1F4435] p-5 space-y-2"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#8C5B2B] dark:text-[#EED285]">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{facet.title}</span>
                          </div>
                          <p className="text-sm sm:text-[15px] text-[#1D2E27] dark:text-[#E7EFEA] leading-relaxed">
                            {facet.body}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Authentic Pulaar Explanation Card ("Dans la splendeur du Pulaar") */}
            <section
              aria-label="Explication en Pulaar authentique"
              className="rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3427] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/55 p-5 sm:p-6 space-y-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#EED285]">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isFf ? 'Faamnagol e ɗemngal Pulaar' : 'Dans la splendeur du Pulaar'}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
                    {displayPulaarTitle || displayTitle}
                  </h2>
                </div>

                {pulaarData?.spokenPulaar && (
                  <SpeakButton
                    text={pulaarData.spokenPulaar}
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    textLanguage="ff"
                    billingToken={billingToken}
                  />
                )}
              </div>

              {loadingPulaar && !pulaarData ? (
                <div className="flex items-center gap-2.5 py-2 text-sm text-[#EED285]/90">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>
                    {isFf
                      ? 'Nana fira e ɗemngal Pulaar laaɓtungal…'
                      : 'Rédaction de l’explication en Pulaar authentique…'}
                  </span>
                </div>
              ) : pulaarData ? (
                <div className="space-y-4">
                  <div className="livre-dor pulaar-glyph space-y-3 text-base text-[#FAF5EA]/94" lang="ff">
                    {pulaarData.paragraphsPulaar.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  {pulaarData.keyTerms.length > 0 && (
                    <div className="pt-3 border-t border-[#D4B059]/25 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-[0.1em] text-[#EED285]">
                        {isFf ? 'Konnguɗi teeŋtuɗi' : 'Vocabulaire Pulaar essentiel'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {pulaarData.keyTerms.map((term, i) => (
                          <div
                            key={`${term.pulaar}-${i}`}
                            className="flex items-center justify-between gap-2.5 rounded-xl bg-[#041A13]/80 border border-[#D4B059]/30 px-3.5 py-2.5 min-h-[52px]"
                          >
                            <div className="min-w-0">
                              <div className="pulaar-term pulaar-glyph text-base font-bold break-words" lang="ff">
                                {term.pulaar}
                              </div>
                              <div className="text-xs text-[#FAF5EA]/82 break-words">
                                {term.french}
                              </div>
                            </div>
                            <SpeakButton
                              text={term.pulaar}
                              uiLanguage={uiLanguage}
                              variantId={variantId}
                              textLanguage="ff"
                              billingToken={billingToken}
                              compact
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {pulaarData.culturalContext && (
                    <div className="pt-3 border-t border-[#D4B059]/25 space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-[0.1em] text-[#EED285]">
                        {isFf ? 'Pinal e aada' : 'Contexte culturel'}
                      </div>
                      <p className="livre-dor text-[15px] text-[#FAF5EA]/90">{pulaarData.culturalContext}</p>
                    </div>
                  )}

                  {pulaarData.examples && pulaarData.examples.length > 0 && (
                    <div className="pt-3 border-t border-[#D4B059]/25 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-[0.1em] text-[#EED285]">
                        {isFf ? 'Misal binndi' : 'Exemples écrits'}
                      </div>
                      {pulaarData.examples.map((ex, i) => (
                        <div key={i} className="rounded-xl bg-[#041A13]/80 border border-[#D4B059]/30 px-3.5 py-3 space-y-1">
                          <p className="pulaar-term pulaar-glyph text-lg leading-snug" lang="ff">{ex.pulaar}</p>
                          <p className="text-sm text-[#FAF5EA]/90">{ex.french}</p>
                          {ex.note && <p className="fiche-note text-xs text-[#FAF5EA]/75">{ex.note}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {pulaarData.accentNotes && (
                    <div className="fiche-rule" />
                  )}
                  {pulaarData.accentNotes && (
                    <p className="fiche-note pulaar-glyph text-sm text-[#FAF5EA]/85">
                      <span className="font-semibold not-italic text-[#EED285]">{isFf ? 'Alkule teeŋtuɗe : ' : 'Accents & lettres : '}</span>
                      {pulaarData.accentNotes}
                    </p>
                  )}
                </div>
              ) : null}
            </section>

            {/* Live Multi-Photo HD Wikimedia Commons Gallery (Unique Real Photos ONLY) */}
            {visiblePhotos.length > 0 && (
              <section
                aria-label={`Galerie de photographies HD : ${displayTitle}`}
                className="rounded-2xl bg-[#FAF5EA] dark:bg-[#10261E] border border-[#DFC996] dark:border-[#D4B059]/30 p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Camera className="w-5 h-5 text-[#9A7426] dark:text-[#EED285] shrink-0" />
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                      {isFf
                        ? `Nate HD goongaaje — ${displayTitle}`
                        : `Photographies HD — ${displayTitle}`}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#53635C] dark:text-[#A9C0B5] tabular-nums">
                    {visiblePhotos.length} photo{visiblePhotos.length > 1 ? 's' : ''} Wikimedia Commons
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {visiblePhotos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#071D15] border border-[#E6DFD1] dark:border-[#1F4435] hover:border-[#D4B059] text-start transition-all min-h-[110px]"
                    >
                      <img
                        src={photo.thumbUrl}
                        alt={photo.caption || photo.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedPhotos((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#041812]/90 via-transparent to-transparent"
                      />
                      <span className="absolute top-2 end-2 w-8 h-8 rounded-lg bg-[#071D15]/80 border border-[#D4B059]/45 text-[#EED285] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                      <div className="absolute bottom-2 inset-x-2.5">
                        <p className="text-xs font-medium text-[#FAF5EA] line-clamp-2 leading-snug">
                          {photo.title || photo.caption}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Full Live Wikipedia Encyclopedic Article */}
            {article && (article.paragraphs.length > 0 || article.sections.length > 0) && (
              <section className="space-y-4 max-w-3xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE5D1] dark:border-[#1F352C] pb-3">
                  <h2 className="font-display text-2xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                    {isFf ? 'Winndannde timmunde (Wikipédia)' : 'Article encyclopédique Wikipédia'}
                  </h2>
                  <a
                    href={article.wikipediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#9A7426] dark:text-[#EED285] hover:underline min-h-[40px]"
                  >
                    <span>Source Wikipédia</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="space-y-3.5 text-base text-[#22322B] dark:text-[#E7E3D8] leading-relaxed">
                  {article.paragraphs.map((para, idx) => (
                    <p
                      key={`intro-${idx}`}
                      className={idx === 0 ? 'font-medium text-[#0D3B2E] dark:text-[#FAF5EA]' : ''}
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {article.sections.length > 0 && (
                  <div className="space-y-5 pt-2">
                    {article.sections.map((sec) => (
                      <div key={sec.heading} className="space-y-2">
                        <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#EED285]">
                          {sec.heading}
                        </h3>
                        <div className="space-y-2.5 text-base text-[#283932] dark:text-[#DCE6E0] leading-relaxed">
                          {sec.paragraphs.map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Related Live Topics + Optional Chat Deep-Dive */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#EFE5D1] dark:border-[#1F352C]">
              {article && article.relatedTopics.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-[0.1em] text-[#8C5B2B] dark:text-[#EED285]">
                    {isFf ? 'Toɓɓe goɗɗe jokkondirɗe' : 'Poursuivre l’exploration'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {article.relatedTopics.map((rel) => (
                      <button
                        key={rel.title}
                        type="button"
                        onClick={() => onSearchTopic(rel.title)}
                        className="px-3.5 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#DFC996] dark:border-[#244237] hover:border-[#D4B059] text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] min-h-[44px] transition-colors"
                      >
                        {rel.title}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 text-xs text-[#53635C] dark:text-[#A9C0B5]">
                  <Globe className="w-4 h-4 text-[#D4B059]" />
                  <span>Wikipédia · Wikimedia Commons · PULAAR</span>
                </div>
              )}

              {onAskInChat && (
                <button
                  type="button"
                  onClick={() =>
                    onAskInChat(
                      `Explique-moi « ${displayTitle} » en détail en français et en Pulaar.`
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-sm font-bold min-h-[48px] whitespace-nowrap shrink-0 hover:brightness-105 transition-all"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>
                    {isFf ? 'Yeewtu ndee toɓɓere' : 'Approfondir dans Discuter'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen HD Lightbox with Charon Audio Description */}
      {activeLightbox && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          className="fixed inset-0 z-[80] bg-[#04140E]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-[#07261C] border border-[#D4B059]/50 overflow-hidden shadow-2xl text-[#FAF5EA]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#03120D] flex items-center justify-center">
              <img
                src={activeLightbox.url || activeLightbox.thumbUrl}
                alt={activeLightbox.caption || activeLightbox.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Fermer"
                className="absolute top-3 end-3 w-11 h-11 rounded-xl bg-[#071D15]/90 border border-[#D4B059]/50 text-[#FAF5EA] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length)
                    }
                    aria-label="Photographie précédente"
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-[#071D15]/90 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)}
                    aria-label="Photographie suivante"
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-[#071D15]/90 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 max-w-xl">
                <div className="text-sm sm:text-base font-bold text-[#EED285]">
                  {activeLightbox.title} ({lightboxIdx + 1} / {visiblePhotos.length})
                </div>
                <p className="text-sm text-[#E2ECE7] leading-relaxed">{activeLightbox.caption}</p>
                <p className="text-xs text-[#A9C0B5]">
                  Crédit : {activeLightbox.author} · {activeLightbox.license}
                </p>
              </div>
              <SpeakButton
                text={`${displayTitle}. ${activeLightbox.caption || activeLightbox.title}`}
                uiLanguage={uiLanguage}
                variantId={variantId}
                textLanguage="fr"
                billingToken={billingToken}
                compact
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
