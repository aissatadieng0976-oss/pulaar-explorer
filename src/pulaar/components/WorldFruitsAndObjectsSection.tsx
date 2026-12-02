import React, { useMemo, useState } from 'react';
import {
  Apple,
  ArrowLeft,
  ArrowUpRight,
  Carrot,
  Globe,
  Package,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  WORLD_FRUITS_AND_OBJECTS,
  type WorldCatalogItem,
  type WorldItemCategory,
} from '../data/worldFruitsAndObjects';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import { SpeakButton } from './VoiceControls';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface WorldFruitsAndObjectsSectionProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  onExploreLiveTopic?: (topic: string) => void;
}

type FilterCategory = 'tous' | WorldItemCategory;

const CATEGORY_META: Record<
  FilterCategory,
  {
    fr: string;
    ff: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  tous: {
    fr: 'Tout (Fruits, Légumes & Objets)',
    ff: 'Fof (Ɓiɓɓe leɗɗe & Kuutorɗe)',
    en: 'All (Fruits, Vegetables & Objects)',
    icon: Sparkles,
  },
  fruits: {
    fr: 'Fruits du monde',
    ff: 'Ɓiɓɓe leɗɗe aduna',
    en: 'World Fruits',
    icon: Apple,
  },
  legumes: {
    fr: 'Légumes du monde',
    ff: 'Leɗɗe ñaameteede',
    en: 'World Vegetables',
    icon: Carrot,
  },
  objets: {
    fr: 'Objets du monde',
    ff: 'Kuutorɗe e geɗe aduna',
    en: 'World Objects',
    icon: Package,
  },
};

export const WorldFruitsAndObjectsSection: React.FC<WorldFruitsAndObjectsSectionProps> = ({
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  onExploreLiveTopic,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const [category, setCategory] = useState<FilterCategory>('tous');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<WorldCatalogItem | null>(null);

  const counts = useMemo(() => {
    return {
      tous: WORLD_FRUITS_AND_OBJECTS.length,
      fruits: WORLD_FRUITS_AND_OBJECTS.filter((i) => i.category === 'fruits').length,
      legumes: WORLD_FRUITS_AND_OBJECTS.filter((i) => i.category === 'legumes').length,
      objets: WORLD_FRUITS_AND_OBJECTS.filter((i) => i.category === 'objets').length,
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = query
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    return WORLD_FRUITS_AND_OBJECTS.filter((item) => {
      if (category !== 'tous' && item.category !== category) return false;
      if (!q) return true;
      const hay = `${item.nameFr} ${item.nameEn} ${item.namePulaar} ${item.phonetic} ${item.originFr} ${item.noteFr} ${item.noteFf}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [category, query]);

  if (selectedItem) {
    const catLabel = isFf
      ? CATEGORY_META[selectedItem.category].ff
      : isEn
      ? CATEGORY_META[selectedItem.category].en
      : CATEGORY_META[selectedItem.category].fr;

    const fullSpeechFr = `${selectedItem.nameFr}. En Pulaar : ${selectedItem.namePulaar}. Origine : ${selectedItem.originFr}. ${selectedItem.noteFr}`;
    const fullSpeechFf = `${selectedItem.namePulaar}. ${selectedItem.noteFf}`;

    return (
      <article className="rounded-3xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#D4B059]/40 overflow-hidden shadow-sm">
        <div className="bg-[#06261C] text-[#FAF5EA] px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4B059]/30">
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#EED285] hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>
              {isFf
                ? 'Rutto to ɓiɓɓe leɗɗe e kuutorɗe'
                : isEn
                ? 'Back to Fruits, Vegetables & Objects'
                : 'Retour aux Fruits, Légumes & Objets'}
            </span>
          </button>

          {onExploreLiveTopic && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(selectedItem.nameFr)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[44px] hover:brightness-105"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>
                {isFf
                  ? 'Yiylo e Wikipédia + Pulaar'
                  : 'Approfondir en direct (Wikipédia + Pulaar)'}
              </span>
            </button>
          )}
        </div>

        <div className="relative h-60 sm:h-76 w-full bg-[#06261C] overflow-hidden">
          <WikimediaDocPhoto
            query={selectedItem.wikimediaQuery}
            fallbackQuery={selectedItem.wikimediaFallback}
            alt={selectedItem.nameFr}
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#051B14]/95 via-[#06261C]/45 to-transparent"
          />
          <div className="absolute bottom-5 inset-x-5 sm:inset-x-7 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
              {catLabel} · {isFf ? selectedItem.originFf : selectedItem.originFr}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF5EA] leading-tight">
              {selectedItem.nameFr}
              <span className="font-normal text-lg sm:text-2xl text-[#FAF5EA]/75 ms-2">
                ({selectedItem.nameEn})
              </span>
            </h2>
            <p className="font-display italic text-lg sm:text-2xl text-[#F4DA8E]">
              Pulaar : {selectedItem.namePulaar}{' '}
              <span className="not-italic text-sm sm:text-base text-[#FAF5EA]/80">
                {selectedItem.phonetic}
              </span>
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          {/* Voice Playback Controls (Gemini Male Voice Charon — Pulaar & French) */}
          <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-5 h-5 text-[#9A7426] dark:text-[#EED285] shrink-0" />
              <div className="text-sm font-semibold text-[#0D3B2E] dark:text-[#FAF5EA]">
                {isFf
                  ? 'Heɗo e Pulaar e Farayse (daande Charon)'
                  : 'Écouter en Pulaar et en français (voix d’homme Charon)'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <SpeakButton
                text={fullSpeechFf}
                textLanguage="ff"
                uiLanguage={uiLanguage}
                variantId={variantId}
                billingToken={billingToken}
              />
              <SpeechReaderBar
                id={`world-item-${selectedItem.id}`}
                text={fullSpeechFr}
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8C5B2B] dark:text-[#EED285]">
                Présentation en français
              </div>
              <p className="text-sm sm:text-base text-[#1A2923] dark:text-[#E8E4D9] leading-relaxed">
                {selectedItem.noteFr}
              </p>
            </div>
            <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#EED285]">
                Firo e Pulaar
              </div>
              <p className="text-sm sm:text-base text-[#FAF5EA]/92 leading-relaxed">
                {selectedItem.noteFf}
              </p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <section
      aria-label="Fruits, Légumes et Objets du Monde"
      className="space-y-5"
    >
      {/* Header & Search */}
      <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
              {isFf
                ? 'Ɓiɓɓe leɗɗe, Leɗɗe ñaameteede & Kuutorɗe Aduna · Nate HD & Daande Charon'
                : 'Imagier Encyclopédique Universel · Photos HD & Voix Charon'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
              {isFf
                ? 'Ɓiɓɓe leɗɗe, Leɗɗe & Kuutorɗe Aduna'
                : isEn
                ? 'World Fruits, Vegetables & Objects'
                : 'Fruits, Légumes & Objets du Monde'}
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/85 max-w-2xl leading-relaxed">
              {isFf
                ? 'Anndu inɗe ɓiɓɓe leɗɗe, leɗɗe ñaameteede e kuutorɗe winndere ndee e Pulaar, Farayse e Engele, e nate laaɓtuɗe e daande gorko Charon.'
                : 'Découvrez les fruits tropicaux et tempérés, légumes des terroirs et objets du quotidien de tous les continents — en Pulaar, français et anglais, illustrés par de vraies photos HD et lus par la voix Charon.'}
            </p>
          </div>
          <div className="text-xs font-semibold text-[#EED285] tabular-nums whitespace-nowrap">
            {filteredItems.length} / {WORLD_FRUITS_AND_OBJECTS.length}{' '}
            {isFf ? 'geɗe' : isEn ? 'items' : 'fiches illustrées'}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#EED285] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isFf
                  ? 'Yiylo ɓiɗɗo lekki, lekki walla kuutorgal (yeru : Mango, Jaabi, Horde, Deftere)…'
                  : 'Rechercher un fruit, un légume ou un objet (ex. Mangue, Baobab, Gombo, Calebasse, Livre)…'
              }
              aria-label="Rechercher un fruit, légume ou objet du monde"
              className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-[#093225] border border-[#D4B059]/50 text-sm text-[#FAF5EA] placeholder:text-[#FAF5EA]/55 focus:outline-none focus:ring-2 focus:ring-[#EED285] min-h-[44px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-[#FAF5EA]/70 hover:text-[#EED285]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {onExploreLiveTopic && query.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(query.trim())}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[44px] whitespace-nowrap hover:brightness-105"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>
                {isFf
                  ? `Yiylo « ${query.trim()} » e Wikipédia`
                  : `Rechercher « ${query.trim()} » en direct`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Buttons (44px+ touch targets) */}
      <div className="flex flex-wrap items-center gap-2">
        {(['tous', 'fruits', 'legumes', 'objets'] as FilterCategory[]).map((cat) => {
          const meta = CATEGORY_META[cat];
          const Icon = meta.icon;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] border transition-colors ${
                active
                  ? 'bg-[#06261C] dark:bg-[#D4B059] text-[#EED285] dark:text-[#06261C] border-[#D4B059]/60'
                  : 'bg-white dark:bg-[#0E201A] text-[#273831] dark:text-[#C5D5CD] border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{isFf ? meta.ff : isEn ? meta.en : meta.fr}</span>
              <span className="opacity-75 tabular-nums">({counts[cat]})</span>
            </button>
          );
        })}
      </div>

      {/* Empty Search Fallback -> Direct Live Wikipedia Search */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#1F352C] p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0D3B2E] dark:text-[#FAF5EA]">
            {isFf
              ? `Alaa huunde yiytaa e doggol ngol ngam « ${query} ».`
              : `Aucun élément dans ce répertoire pour « ${query} ».`}
          </p>
          {onExploreLiveTopic && query.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(query.trim())}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[44px]"
            >
              <Globe className="w-4 h-4" />
              <span>
                Explorer « {query.trim()} » en direct sur Wikipédia & Wikimedia Commons
              </span>
            </button>
          )}
        </div>
      ) : (
        /* Illustrated Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const catLabel = isFf
              ? CATEGORY_META[item.category].ff
              : isEn
              ? CATEGORY_META[item.category].en
              : CATEGORY_META[item.category].fr;

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] flex flex-col justify-between transition-colors shadow-xs"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="block w-full text-start group"
                  >
                    <WikimediaDocPhoto
                      query={item.wikimediaQuery}
                      fallbackQuery={item.wikimediaFallback}
                      alt={item.nameFr}
                      className="h-44 w-full"
                      imgClassName="object-cover object-center group-hover:scale-105"
                    />
                    <div className="p-4 sm:p-5 space-y-2">
                      <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#E5C675] truncate">
                        {catLabel} · {isFf ? item.originFf : item.originFr}
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA] group-hover:text-[#9A7426] dark:group-hover:text-[#EED285] leading-snug">
                          {item.nameFr}
                          <span className="font-normal text-sm text-[#53635C] dark:text-[#9DB2A8] ms-1.5">
                            · {item.nameEn}
                          </span>
                        </h3>
                        <p className="text-sm font-bold text-[#0D3B2E] dark:text-[#EED285]">
                          Pulaar : {item.namePulaar}{' '}
                          <span className="font-normal text-xs text-[#53635C] dark:text-[#9DB2A8]">
                            {item.phonetic}
                          </span>
                        </p>
                      </div>
                      <p className="text-xs sm:text-sm text-[#4A5A53] dark:text-[#B4C8BF] line-clamp-2 leading-relaxed">
                        {isFf ? item.noteFf : item.noteFr}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="mx-4 sm:mx-5 mb-4 pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                  <SpeakButton
                    text={`${item.namePulaar}. ${item.nameFr}`}
                    textLanguage="ff"
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    billingToken={billingToken}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285] hover:underline min-h-[38px]"
                  >
                    <span>{isFf ? 'Uddit kaayit' : 'Voir la fiche'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
