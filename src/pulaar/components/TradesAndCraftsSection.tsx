// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Frame,
  Globe,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { PROFESSIONS_ENTRIES, type KnowledgeArticle } from '../data/universalKnowledge';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import { SpeakButton } from './VoiceControls';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface TradesAndCraftsSectionProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  onExploreLiveTopic?: (topic: string) => void;
  onOpenMuseum?: () => void;
}

const CATEGORY_ORDER = [
  'tous',
  'Artisanat traditionnel',
  'Terre, Alimentation & Nature',
  'Santé & Soin',
  'Éducation & Transmission',
  'Sciences, Numérique & Innovation',
  'Commerce & Gestion',
  'Arts, Sculpture & Matière',
  'Métiers modernes & techniques',
] as const;

const CATEGORY_SHORT_LABELS: Record<string, { fr: string; ff: string; en: string }> = {
  tous: { fr: 'Tous les métiers', ff: 'Golle fof', en: 'All trades' },
  'Artisanat traditionnel': { fr: 'Artisanat', ff: 'Ñeeñal', en: 'Crafts' },
  'Terre, Alimentation & Nature': {
    fr: 'Agriculture, Élevage & Pêche',
    ff: 'Demal, Ngaynaaka & Awo',
    en: 'Farming, Herding & Fishing',
  },
  'Santé & Soin': { fr: 'Médecine & Santé', ff: 'Cellal & Safaara', en: 'Medicine & Health' },
  'Éducation & Transmission': { fr: 'Enseignement', ff: 'Jaŋde', en: 'Teaching' },
  'Sciences, Numérique & Innovation': {
    fr: 'Numérique & Solaire',
    ff: 'Ordinateer & Naange',
    en: 'Tech & Solar',
  },
  'Commerce & Gestion': { fr: 'Commerce & Gestion', ff: 'Njulaagu', en: 'Trade & Finance' },
  'Arts, Sculpture & Matière': { fr: 'Arts & Création', ff: 'Naalankaagal', en: 'Arts & Design' },
  'Métiers modernes & techniques': {
    fr: 'Métiers modernes & techniques',
    ff: 'Karallaagal hannde',
    en: 'Modern & Technical',
  },
};

export const TradesAndCraftsSection: React.FC<TradesAndCraftsSectionProps> = ({
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  onExploreLiveTopic,
  onOpenMuseum,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const [category, setCategory] = useState<string>('tous');
  const [query, setQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<KnowledgeArticle | null>(null);

  const filteredTrades = useMemo(() => {
    const q = query
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    return PROFESSIONS_ENTRIES.filter((item) => {
      if (category !== 'tous' && item.subCategory !== category) return false;
      if (!q) return true;
      const hay = `${item.titleFr} ${item.titleNative || ''} ${item.subCategory} ${item.subtitleFr} ${item.summaryFr} ${item.tags.join(' ')}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [category, query]);

  if (selectedTrade) {
    const readTextFr = `${selectedTrade.titleFr}. En Pulaar : ${selectedTrade.titleNative || selectedTrade.titleFr}. ${selectedTrade.summaryFr} ${selectedTrade.bodyParagraphsFr.join(' ')}`;

    return (
      <article className="rounded-3xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#D4B059]/40 overflow-hidden shadow-sm">
        <div className="bg-[#06261C] text-[#FAF5EA] px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4B059]/30">
          <button
            type="button"
            onClick={() => setSelectedTrade(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#EED285] hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{isFf ? 'Rutto to golle fof' : 'Retour aux métiers & savoir-faire'}</span>
          </button>

          {onExploreLiveTopic && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(selectedTrade.titleFr)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[44px] hover:brightness-105"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>{isFf ? 'Yiylo e Wikipédia + Pulaar' : 'Approfondir en direct (Wikipédia + Pulaar)'}</span>
            </button>
          )}
        </div>

        <div className="relative h-56 sm:h-72 w-full bg-[#06261C] overflow-hidden">
          <WikimediaDocPhoto
            query={`${selectedTrade.titleFr} ${selectedTrade.tags.slice(0, 2).join(' ')}`.trim()}
            fallbackQuery={`${selectedTrade.tags[0] || selectedTrade.titleFr} craft profession`}
            alt={selectedTrade.titleFr}
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#051B14]/95 via-[#06261C]/45 to-transparent"
          />
          <div className="absolute bottom-5 inset-x-5 sm:inset-x-7 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
              {selectedTrade.subCategory}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF5EA] leading-tight">
              {selectedTrade.titleFr}
            </h2>
            {selectedTrade.titleNative && (
              <p className="font-display italic text-lg sm:text-2xl text-[#F4DA8E]">
                Pulaar : {selectedTrade.titleNative}
              </p>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          {/* Voice Controls (Pulaar + French via Gemini Charon) */}
          <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-5 h-5 text-[#9A7426] dark:text-[#EED285] shrink-0" />
              <div className="text-sm font-semibold text-[#0D3B2E] dark:text-[#FAF5EA]">
                {isFf ? 'Heɗo ndee golle e daande Charon' : 'Écouter en Pulaar et en français (voix Charon)'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {selectedTrade.titleNative && (
                <SpeakButton
                  text={selectedTrade.titleNative}
                  textLanguage="ff"
                  uiLanguage={uiLanguage}
                  variantId={variantId}
                  billingToken={billingToken}
                />
              )}
              <SpeechReaderBar
                id={`trade-${selectedTrade.id}`}
                text={readTextFr}
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>
          </div>

          <div className="space-y-4 text-base text-[#22322B] dark:text-[#E7E3D8] leading-relaxed max-w-3xl">
            <p className="font-semibold text-[#0D3B2E] dark:text-[#FAF5EA]">{selectedTrade.summaryFr}</p>
            {selectedTrade.bodyParagraphsFr.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {selectedTrade.keyFacts.length > 0 && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {selectedTrade.keyFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4"
                >
                  <dt className="text-xs font-bold uppercase tracking-[0.08em] text-[#8C5B2B] dark:text-[#EED285]">
                    {fact.label}
                  </dt>
                  <dd className="text-sm sm:text-base font-medium text-[#16231E] dark:text-[#F5EFE2] mt-1">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {selectedTrade.linkedArtistSlug && onOpenMuseum && (
            <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#EED285]">
                  Hommage à l’Artiste Pionnier
                </div>
                <div className="font-display text-xl font-bold">
                  Papa Malick Dieng — Maître des matières
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenMuseum}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-sm font-bold min-h-[46px] shrink-0"
              >
                <Frame className="w-4 h-4" />
                <span>Ouvrir l’Hommage</span>
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <section aria-label="Métiers et Savoir-faire du monde" className="space-y-5">
      {/* Search + Instant Live Search Bar for ANY trade in the world */}
      <div className="rounded-2xl bg-white dark:bg-[#102A20] border border-[#E6DFD1] dark:border-[#1F4435] p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#8C5B2B] dark:text-[#EED285]">
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>{isFf ? 'Golle & Karallaagal Aduna' : 'Métiers & Savoir-faire du Monde'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
              {isFf
                ? 'Ñeeñal, demal, ngaynaaka, cellal, jaŋde e karallaagal'
                : 'Artisanat, agriculture, élevage, médecine, enseignement, numérique & commerce'}
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#53635C] dark:text-[#A9C0B5] tabular-nums shrink-0">
            {filteredTrades.length} métier{filteredTrades.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9A7426] dark:text-[#EED285] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isFf
                  ? 'Yiylo golle (Baylo, Demoowo, Cafroowo, Jannginoowo, Julaajo…)'
                  : 'Rechercher un métier en français ou en Pulaar (forgeron, baylo, médecin, agriculteur…)'
              }
              aria-label="Rechercher un métier ou un savoir-faire"
              className="w-full ps-10 pe-10 py-3 rounded-xl bg-[#FAF5EA] dark:bg-[#0B1F17] border border-[#D9CEB8] dark:border-[#244D3D] text-sm sm:text-base text-[#16231E] dark:text-[#F5EFE2] placeholder:text-[#66756F] dark:placeholder:text-[#A9C0B5] min-h-[48px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#53635C] dark:text-[#A9C0B5]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {onExploreLiveTopic && query.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(query.trim())}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-sm font-bold min-h-[48px] whitespace-nowrap shrink-0 hover:brightness-105"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>{isFf ? 'Yiylo e direct' : 'Explorer en direct'}</span>
            </button>
          )}
        </div>

        {/* Accessible 44px+ Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_ORDER.map((cat) => {
            const lbl = CATEGORY_SHORT_LABELS[cat];
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                    : 'bg-[#FAF5EA] dark:bg-[#0B1F17] text-[#3D4C46] dark:text-[#C5D8CE] border-[#E6DFD1] dark:border-[#244D3D] hover:border-[#D4B059]'
                }`}
              >
                {isFf ? lbl.ff : isEn ? lbl.en : lbl.fr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive, Proportionally Balanced Cards Grid */}
      {filteredTrades.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#102A20] border border-[#E6DFD1] dark:border-[#1F4435] p-8 text-center space-y-3">
          <p className="text-base font-semibold text-[#0D3B2E] dark:text-[#FAF5EA]">
            Aucun métier local trouvé pour « {query} ».
          </p>
          {onExploreLiveTopic && query.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(query.trim())}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-sm font-bold min-h-[48px]"
            >
              <Globe className="w-4 h-4" />
              <span>Rechercher « {query.trim()} » dans l’Encyclopédie Vivante</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredTrades.map((trade) => (
            <article
              key={trade.id}
              className="rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F4435] hover:border-[#D4B059] flex flex-col justify-between shadow-xs transition-all group"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedTrade(trade)}
                  className="block w-full text-start focus-visible:outline-none"
                >
                  <div className="relative h-40 w-full bg-[#071D15] overflow-hidden">
                    <WikimediaDocPhoto
                      query={`${trade.titleFr} ${trade.tags.slice(0, 2).join(' ')}`.trim()}
                      fallbackQuery={`${trade.tags[0] || trade.titleFr} craft profession`}
                      alt={trade.titleFr}
                      className="w-full h-full"
                      imgClassName="object-cover object-center group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#051811]/85 via-transparent to-transparent"
                    />
                    {trade.titleNative && (
                      <div className="absolute bottom-2.5 start-3 end-3">
                        <span className="font-display italic text-base font-bold text-[#F4DA8E] drop-shadow-xs">
                          {trade.titleNative}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="text-xs font-semibold text-[#8C5B2B] dark:text-[#EED285]">
                      {trade.subCategory}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA] group-hover:text-[#9A7426] dark:group-hover:text-[#EED285] leading-snug">
                      {trade.titleFr}
                    </h3>
                    <p className="text-sm text-[#4A5B54] dark:text-[#B4C8BF] line-clamp-3 leading-relaxed">
                      {trade.summaryFr}
                    </p>
                  </div>
                </button>
              </div>

              <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                <SpeakButton
                  text={
                    trade.titleNative
                      ? `${trade.titleNative}. ${trade.titleFr}`
                      : trade.titleFr
                  }
                  textLanguage="ff"
                  uiLanguage={uiLanguage}
                  variantId={variantId}
                  billingToken={billingToken}
                  compact
                />
                <button
                  type="button"
                  onClick={() => setSelectedTrade(trade)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#EED285] hover:bg-[#FAF5EA] dark:hover:bg-[#143327] min-h-[44px] transition-colors"
                >
                  <span>{isFf ? 'Uddit' : 'Découvrir'}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
