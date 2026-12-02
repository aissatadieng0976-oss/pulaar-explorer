import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bird,
  Bug,
  Fish,
  Globe,
  PawPrint,
  Search,
  Sparkles,
  Trees,
  Volume2,
  X,
} from 'lucide-react';
import {
  WORLD_ANIMALS,
  type WorldAnimalCategory,
  type WorldAnimalEntry,
} from '../data/worldAnimals';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import { SpeakButton } from './VoiceControls';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface WorldAnimalsSectionProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  onExploreLiveTopic?: (topic: string) => void;
}

type AnimalFilter = 'tous' | WorldAnimalCategory;

const ANIMAL_CATEGORY_META: Record<
  AnimalFilter,
  {
    fr: string;
    ff: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  tous: {
    fr: 'Tous les animaux',
    ff: 'Daabaaji fof',
    en: 'All animals',
    icon: Sparkles,
  },
  savane_sahel: {
    fr: 'Savane, Sahel & Élevage',
    ff: 'Ladde, Sahel & Ngaynaaka',
    en: 'Savanna & Sahel',
    icon: PawPrint,
  },
  forets_montagnes: {
    fr: 'Forêts & Montagnes',
    ff: 'Leɗɗe & Kooseeje',
    en: 'Forests & Mountains',
    icon: Trees,
  },
  oiseaux: {
    fr: 'Oiseaux du ciel',
    ff: 'Colli asamaan',
    en: 'Birds of the sky',
    icon: Bird,
  },
  oceans_fleuves: {
    fr: 'Océans & Fleuves',
    ff: 'Geece & Maaje',
    en: 'Oceans & Rivers',
    icon: Fish,
  },
  insectes_petits: {
    fr: 'Insectes & Petites merveilles',
    ff: 'Kullon tokooson',
    en: 'Insects & Small wonders',
    icon: Bug,
  },
};

export const WorldAnimalsSection: React.FC<WorldAnimalsSectionProps> = ({
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  onExploreLiveTopic,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const [category, setCategory] = useState<AnimalFilter>('tous');
  const [query, setQuery] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState<WorldAnimalEntry | null>(null);

  const counts = useMemo(() => {
    return {
      tous: WORLD_ANIMALS.length,
      savane_sahel: WORLD_ANIMALS.filter((a) => a.category === 'savane_sahel').length,
      forets_montagnes: WORLD_ANIMALS.filter((a) => a.category === 'forets_montagnes').length,
      oiseaux: WORLD_ANIMALS.filter((a) => a.category === 'oiseaux').length,
      oceans_fleuves: WORLD_ANIMALS.filter((a) => a.category === 'oceans_fleuves').length,
      insectes_petits: WORLD_ANIMALS.filter((a) => a.category === 'insectes_petits').length,
    };
  }, []);

  const filteredAnimals = useMemo(() => {
    const q = query
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    return WORLD_ANIMALS.filter((animal) => {
      if (category !== 'tous' && animal.category !== category) return false;
      if (!q) return true;
      const hay = `${animal.nameFr} ${animal.nameEn} ${animal.namePulaar} ${animal.phonetic} ${animal.regionFr} ${animal.dietFr} ${animal.noteFr} ${animal.noteFf}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [category, query]);

  if (selectedAnimal) {
    const catLabel = isFf
      ? ANIMAL_CATEGORY_META[selectedAnimal.category].ff
      : isEn
      ? ANIMAL_CATEGORY_META[selectedAnimal.category].en
      : ANIMAL_CATEGORY_META[selectedAnimal.category].fr;

    const speechFr = `${selectedAnimal.nameFr}. En Pulaar : ${selectedAnimal.namePulaar}. Habitat : ${selectedAnimal.regionFr}. Régime : ${selectedAnimal.dietFr}. ${selectedAnimal.noteFr}`;
    const speechFf = `${selectedAnimal.namePulaar}. ${selectedAnimal.noteFf}`;

    return (
      <article className="rounded-3xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#D4B059]/40 overflow-hidden shadow-sm">
        <div className="bg-[#06261C] text-[#FAF5EA] px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4B059]/30">
          <button
            type="button"
            onClick={() => setSelectedAnimal(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#EED285] hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>
              {isFf
                ? 'Rutto to daabaaji aduna'
                : isEn
                ? 'Back to Animals of the World'
                : 'Retour aux Animaux du Monde'}
            </span>
          </button>

          {onExploreLiveTopic && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(selectedAnimal.nameFr)}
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
            query={selectedAnimal.wikimediaQuery}
            fallbackQuery={selectedAnimal.wikimediaFallback}
            alt={selectedAnimal.nameFr}
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#051B14]/95 via-[#06261C]/45 to-transparent"
          />
          <div className="absolute bottom-5 inset-x-5 sm:inset-x-7 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
              {catLabel} · {selectedAnimal.dietFr}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF5EA] leading-tight">
              {selectedAnimal.nameFr}
              <span className="font-normal text-lg sm:text-2xl text-[#FAF5EA]/75 ms-2">
                ({selectedAnimal.nameEn})
              </span>
            </h2>
            <p className="font-display italic text-lg sm:text-2xl text-[#F4DA8E]">
              Pulaar : {selectedAnimal.namePulaar}{' '}
              <span className="not-italic text-sm sm:text-base text-[#FAF5EA]/80">
                {selectedAnimal.phonetic}
              </span>
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          <div className="text-xs sm:text-sm text-[#4A5A53] dark:text-[#B4C8BF]">
            <strong className="text-[#0D3B2E] dark:text-[#FAF5EA]">Régions & habitats :</strong>{' '}
            {isFf ? selectedAnimal.regionFf : selectedAnimal.regionFr}
            <span aria-hidden="true"> · </span>
            <strong className="text-[#0D3B2E] dark:text-[#FAF5EA]">Alimentation :</strong>{' '}
            {selectedAnimal.dietFr}
          </div>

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
                text={speechFf}
                textLanguage="ff"
                uiLanguage={uiLanguage}
                variantId={variantId}
                billingToken={billingToken}
              />
              <SpeechReaderBar
                id={`animal-${selectedAnimal.id}`}
                text={speechFr}
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8C5B2B] dark:text-[#EED285]">
                Fiche naturaliste (Français)
              </div>
              <p className="text-sm sm:text-base text-[#1A2923] dark:text-[#E8E4D9] leading-relaxed">
                {selectedAnimal.noteFr}
              </p>
            </div>
            <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#EED285]">
                Firo e Pulaar
              </div>
              <p className="text-sm sm:text-base text-[#FAF5EA]/92 leading-relaxed">
                {selectedAnimal.noteFf}
              </p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <section aria-label="Animaux du monde" className="space-y-5">
      {/* Header & Search */}
      <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#EED285]">
              {isFf
                ? 'Daabaaji Aduna · Nate HD Wikimedia & Daande Charon'
                : 'Bestiaire Universel Vivant · Photos HD & Voix Charon'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
              {isFf
                ? 'Daabaaji Aduna Fof'
                : isEn
                ? 'Animals of the World'
                : 'Animaux du Monde'}
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/85 max-w-2xl leading-relaxed">
              {isFf
                ? 'Yiytu daabaaji ladde, kooseeje, colli asamaan, liɗɗi geece e kullon tokooson e Pulaar, Farayse e Engele, e nate HD e daande Charon.'
                : 'Explorez la faune des savanes du Sahel, des forêts, des montagnes, des cieux et des océans — avec leurs noms authentiques en Pulaar, français et anglais, de vraies photos HD et la voix d’homme Charon.'}
            </p>
          </div>
          <div className="text-xs font-semibold text-[#EED285] tabular-nums whitespace-nowrap">
            {filteredAnimals.length} / {WORLD_ANIMALS.length}{' '}
            {isFf ? 'daabaaji' : isEn ? 'species' : 'espèces illustrées'}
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
                  ? 'Yiylo daaba (yeru : Nagge, Mbaroodi, Ñiiwa, Tireewa, Baleen, ÑAaku)…'
                  : 'Rechercher un animal du monde (ex. Lion, Éléphant, Nagge, Panda, Baleine, Abeille)…'
              }
              aria-label="Rechercher un animal du monde"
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
              <span>Rechercher « {query.trim()} » en direct</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            'tous',
            'savane_sahel',
            'forets_montagnes',
            'oiseaux',
            'oceans_fleuves',
            'insectes_petits',
          ] as AnimalFilter[]
        ).map((cat) => {
          const meta = ANIMAL_CATEGORY_META[cat];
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
      {filteredAnimals.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#1F352C] p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0D3B2E] dark:text-[#FAF5EA]">
            Aucun animal trouvé dans ce répertoire pour « {query} ».
          </p>
          {onExploreLiveTopic && query.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => onExploreLiveTopic(query.trim())}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[44px]"
            >
              <Globe className="w-4 h-4" />
              <span>Explorer « {query.trim()} » en direct sur Wikipédia & Wikimedia Commons</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAnimals.map((animal) => {
            const catLabel = isFf
              ? ANIMAL_CATEGORY_META[animal.category].ff
              : isEn
              ? ANIMAL_CATEGORY_META[animal.category].en
              : ANIMAL_CATEGORY_META[animal.category].fr;

            return (
              <div
                key={animal.id}
                className="overflow-hidden rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] flex flex-col justify-between transition-colors shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setSelectedAnimal(animal)}
                  className="block w-full text-start group"
                >
                  <WikimediaDocPhoto
                    query={animal.wikimediaQuery}
                    fallbackQuery={animal.wikimediaFallback}
                    alt={animal.nameFr}
                    className="h-44 w-full"
                    imgClassName="object-cover object-center group-hover:scale-105"
                  />
                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#E5C675] truncate">
                      {catLabel} · {animal.dietFr}
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA] group-hover:text-[#9A7426] dark:group-hover:text-[#EED285] leading-snug">
                        {animal.nameFr}
                        <span className="font-normal text-sm text-[#53635C] dark:text-[#9DB2A8] ms-1.5">
                          · {animal.nameEn}
                        </span>
                      </h3>
                      <p className="text-sm font-bold text-[#0D3B2E] dark:text-[#EED285]">
                        Pulaar : {animal.namePulaar}{' '}
                        <span className="font-normal text-xs text-[#53635C] dark:text-[#9DB2A8]">
                          {animal.phonetic}
                        </span>
                      </p>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A5A53] dark:text-[#B4C8BF] line-clamp-2 leading-relaxed">
                      {isFf ? animal.noteFf : animal.noteFr}
                    </p>
                  </div>
                </button>

                <div className="mx-4 sm:mx-5 mb-4 pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] flex items-center justify-between gap-2">
                  <SpeakButton
                    text={`${animal.namePulaar}. ${animal.nameFr}`}
                    textLanguage="ff"
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    billingToken={billingToken}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedAnimal(animal)}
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
