// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  Download,
  Eye,
  EyeOff,
  Frame,
  Globe,
  HelpCircle,
  History,
  Languages,
  Layers,
  Leaf,
  MapPin,
  PawPrint,
  Plus,
  Quote,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ALL_KNOWLEDGE_ARTICLES,
  COUNTRIES_ENTRIES,
  CITIES_ENTRIES,
  HISTORY_ENTRIES,
  NATURE_UNIVERSE_ENTRIES,
  PROFESSIONS_ENTRIES,
  PULAAR_TEN_DIMENSIONS,
  TIINDI_RIDDLES,
  WORLD_PROVERBS,
  type KnowledgeArticle,
  type KnowledgeSectionId,
} from '../data/universalKnowledge';
import {
  LANGUAGE_REGION_LABELS,
  LIVING_LANGUAGES,
  VITALITY_LABELS,
  WORLD_SCRIPTS,
  type LanguageWorldRegion,
} from '../data/livingLanguages';
import { SpeechReaderBar } from './SpeechReaderBar';
import { WorldLocalitiesExplorer } from './WorldLocalitiesExplorer';
import { WorldCountriesExplorer } from './WorldCountriesExplorer';
import { DeepEncyclopediaTabs, type DeepEncyclopediaData } from './DeepEncyclopediaSheet';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import { LiveEncyclopediaViewer } from './LiveEncyclopediaViewer';
import { TradesAndCraftsSection } from './TradesAndCraftsSection';
import { WorldFruitsAndObjectsSection } from './WorldFruitsAndObjectsSection';
import { WorldTimeAndSeasonsSection } from './WorldTimeAndSeasonsSection';
import { WorldAnimalsSection } from './WorldAnimalsSection';
import { MicRecorderButton } from './VoiceControls';
import {
  ChapterHeroBanner,
  INCLUSION_LANDSCAPE_IMAGES,
  type InclusionChapterBannerKey,
} from './inclusion/InclusionVisualPictogram';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

const ADULT_DOCUMENTARY_GALLERIES: Array<{
  id: string;
  category: string;
  titleFr: string;
  titleFf: string;
  captionFr: string;
  query: string;
  fallbackQuery: string;
  fallbackArt: 'sahel' | 'heritage' | 'djenne' | 'adamaoua' | 'oasis' | 'lalibela' | 'zimbabwe';
}> = [
  {
    id: 'gal-alimentation',
    category: 'Alimentation & Produits du terroir',
    titleFr: 'Mil, mangues, karité & terroirs nourriciers',
    titleFf: 'Gawri, manngo, karee & nguura leydi',
    captionFr: 'Céréales sahéliennes, vergers tropicaux, épices et savoir-faire culinaires.',
    query: 'African market fresh fruits millet spices harvest',
    fallbackQuery: 'Mango harvest market West Africa',
    fallbackArt: 'sahel',
  },
  {
    id: 'gal-artisanat',
    category: 'Objets & Artisanat',
    titleFr: 'Tissage, poterie, calebasse & orfèvrerie',
    titleFf: 'Caño, loonde, tummbude & ñeeñal',
    captionFr: 'Textiles indigo, céramiques façonnées à la main, bois sculpté et cuir.',
    query: 'West African traditional weaving pottery calabash craft',
    fallbackQuery: 'African artisan pottery textile',
    fallbackArt: 'heritage',
  },
  {
    id: 'gal-emotions',
    category: 'Émotions humaines',
    titleFr: 'Dignité, sérénité, écoute & partage',
    titleFf: 'Ndemngu, deeƴre, heɗagol & renndude',
    captionFr: 'Portraits documentaires et expressions humaines au cœur du vivre-ensemble.',
    query: 'West African elder portrait warm sunlight dignity',
    fallbackQuery: 'African family gathering tea hospitality',
    fallbackArt: 'sahel',
  },
  {
    id: 'gal-metiers',
    category: 'Métiers & Savoir-faire',
    titleFr: 'Forgerons, bâtisseurs, soignants & enseignants',
    titleFf: 'Baylo, mahooɓe, safrirɓe & jannginooɓe',
    captionFr: 'De la forge ancestrale aux professions scientifiques et médicales.',
    query: 'African blacksmith craftsman workshop traditional trade',
    fallbackQuery: 'Traditional craftsman workshop Africa',
    fallbackArt: 'djenne',
  },
  {
    id: 'gal-saisons',
    category: 'Saisons & Climat',
    titleFr: 'Hivernage (Ndungu), Harmattan & saison sèche (Ceedu)',
    titleFf: 'Ndungu, Dabbunde & Ceedu',
    captionFr: 'Cycles des pluies, fleuves en crue, brumes de sable et floraisons sahéliennes.',
    query: 'Sahel rainy season green savanna landscape Senegal river',
    fallbackQuery: 'Senegal river landscape sunset',
    fallbackArt: 'adamaoua',
  },
  {
    id: 'gal-faune',
    category: 'Faune & Nature',
    titleFr: 'Baobabs millénaires, fleuves & faune sauvage',
    titleFf: 'Ɓokki, maaje & kulle ladde',
    captionFr: 'Biodiversité africaine et mondiale en photographies documentaires.',
    query: 'African savanna baobab wildlife elephant nature reserve',
    fallbackQuery: 'Baobab savanna landscape Africa',
    fallbackArt: 'adamaoua',
  },
  {
    id: 'gal-monuments',
    category: 'Monuments & Patrimoine',
    titleFr: 'Djenné, Tombouctou, Lalibela & Grand Zimbabwe',
    titleFf: 'Jenne, Tummbuktu, Lalibela & Mahdiiji mawɗi',
    captionFr: 'Architectures de terre crue, cités savantes et merveilles du monde.',
    query: 'Great Mosque of Djenne Mali architecture heritage',
    fallbackQuery: 'Lalibela Ethiopia rock hewn architecture',
    fallbackArt: 'djenne',
  },
];

function buildArticleDeepData(art: KnowledgeArticle): DeepEncyclopediaData {
  return {
    subjectId: `article-${art.id}`,
    title: art.titleFr,
    regionLabel: `${art.subCategory} · Encyclopédie Pulaagu`,
    historyParagraphs: [
      art.summaryFr,
      ...art.bodyParagraphsFr,
      `À travers les siècles, « ${art.titleFr} » témoigne de la créativité, de la rigueur et de la transmission vivante qui unissent les générations.`,
    ],
    languagesIntro: `Le vocabulaire lié à « ${art.titleFr} » reflète la richesse des appellations locales, des gestes techniques et des expressions transmises oralement.`,
    dialectsList: [
      {
        name: art.titleNative ? `${art.titleFr} (${art.titleNative})` : art.titleFr,
        detail: art.subtitleFr,
      },
      {
        name: 'Transmission orale & lexique Pulaar / Fulfulde',
        detail:
          'Dans les langues africaines et particulièrement en Pulaar, chaque métier, outil, plante ou repère historique possède des termes précis enseignés auprès des aînés et maîtres artisans.',
      },
    ],
    craftsItems: [
      {
        title: `Maîtrise & gestes essentiels — ${art.titleFr}`,
        detail:
          art.keyFacts.length > 0
            ? art.keyFacts.map((f) => `${f.label} : ${f.value}`).join(' · ')
            : art.summaryFr,
      },
      {
        title: 'Apprentissage & transmission intergénérationnelle',
        detail:
          'L’observation patiente, le respect du matériau et l’écoute des anciens constituent les piliers de la transmission durable de ce savoir-faire.',
      },
    ],
    gastronomyItems: [
      {
        title: 'Convivialité & vie quotidienne autour du métier',
        detail:
          'Dans les ateliers, villages et cités, le partage du thé, du repas familial et de la parole accompagne les temps forts du travail et de la création.',
      },
      {
        title: 'Produits locaux & terroirs associés',
        detail: `Valorisation des ressources naturelles et des saveurs régionales liées à l’univers de ${art.titleFr} (${art.subCategory}).`,
      },
    ],
    proverbs: [
      {
        original: 'Golle moƴƴe ko njeenaari duumotoondi.',
        french: 'L’ouvrage accompli avec cœur et patience laisse une trace durable.',
        meaning: `Un hommage à la rigueur et à la noblesse que porte « ${art.titleFr} ».`,
        pulaarEcho: 'Golle moƴƴe ina teddina joomum.',
      },
      {
        original: 'Anndal ko ndonu ngu majjataa.',
        french: 'Le savoir transmis est un héritage qui ne s’efface jamais.',
        meaning: 'Chaque génération enrichit la mémoire collective en partageant ses compétences avec bienveillance.',
        pulaarEcho: 'Anndal e nehdi ko jawdi ɓurndi.',
      },
    ],
    wikimediaQuery: `${art.titleFr} ${art.tags.slice(0, 2).join(' ')}`.trim(),
    wikimediaFallbackQuery: `${art.titleFr} ${art.subCategory}`,
  };
}

const DIMENSION_ARTWORK_KEYS: Record<number, InclusionChapterBannerKey> = {
  1: 'zimbabwe',
  2: 'djenne',
  3: 'bridge',
  4: 'heritage',
  5: 'lalibela',
  6: 'adamaoua',
  7: 'manuscript',
  8: 'learning',
  9: 'oasis',
  10: 'sahel',
};

interface UniversalEncyclopediaWorkspaceProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  initialSection?: KnowledgeSectionId;
  initialArticleId?: string | null;
  initialVillageQuery?: string;
  initialLiveQuery?: string;
  onOpenMuseum: () => void;
  onOpenTools: () => void;
  onOpenAccessibility: () => void;
  onOpenConverter?: () => void;
  onOpenSubscriptions?: () => void;
  onAskInChat?: (prompt: string) => void;
}

interface MemoryVaultItem {
  id: string;
  category: 'Souvenir de famille' | 'Proverbe familial' | 'Histoire d’un village' | 'Recette ou métier';
  title: string;
  content: string;
  createdAt: string;
}

interface LanguageInterestRequest {
  id: string;
  languageName: string;
  regionOrCountry: string;
  isNativeSpeaker: boolean;
  note: string;
  createdAt: string;
}

const STORAGE_MEMORY_VAULT = 'pulaar_private_memory_vault_v1';
const STORAGE_LANG_REQUESTS = 'pulaar_living_languages_requests_v1';

export const UniversalEncyclopediaWorkspace: React.FC<UniversalEncyclopediaWorkspaceProps> = ({
  uiLanguage,
  variantId,
  billingToken = null,
  initialSection = 'pays',
  initialArticleId = null,
  initialVillageQuery = '',
  initialLiveQuery = '',
  onOpenMuseum,
  onOpenTools,
  onOpenAccessibility,
  onOpenConverter,
  onOpenSubscriptions,
  onAskInChat,
}) => {
  const isFf = uiLanguage === 'ff';

  const [section, setSection] = useState<KnowledgeSectionId>(initialSection);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(initialArticleId);
  const [searchQuery, setSearchQuery] = useState(initialLiveQuery || '');
  const [activeLiveQuery, setActiveLiveQuery] = useState<string | null>(
    initialLiveQuery?.trim() ? initialLiveQuery.trim() : null
  );
  const [micError, setMicError] = useState('');
  const [villageQueryOverride, setVillageQueryOverride] = useState(initialVillageQuery);
  const [subFilter, setSubFilter] = useState<string>('tous');
  const [langRegionFilter, setLangRegionFilter] = useState<LanguageWorldRegion | 'tous'>('tous');

  // Tiindi interactive riddle reveal & anti-repetition shuffle
  const [revealedTiindiIds, setRevealedTiindiIds] = useState<Record<string, boolean>>({});
  const [tiindiHintIds, setTiindiHintIds] = useState<Record<string, boolean>>({});
  const [featuredTiindiIndex, setFeaturedTiindiIndex] = useState<number>(0);

  // Private Memory Vault (100% localStorage)
  const [memories, setMemories] = useState<MemoryVaultItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MEMORY_VAULT);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [memTitle, setMemTitle] = useState('');
  const [memCategory, setMemCategory] = useState<MemoryVaultItem['category']>('Souvenir de famille');
  const [memContent, setMemContent] = useState('');

  // Language interest / native contribution requests (§67)
  const [langRequests, setLangRequests] = useState<LanguageInterestRequest[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LANG_REQUESTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [reqLangName, setReqLangName] = useState('');
  const [reqRegion, setReqRegion] = useState('');
  const [reqNative, setReqNative] = useState(true);
  const [reqNote, setReqNote] = useState('');
  const [reqSavedMsg, setReqSavedMsg] = useState('');

  useEffect(() => {
    setSection(initialSection);
    setSubFilter('tous');
  }, [initialSection]);

  useEffect(() => {
    setVillageQueryOverride(initialVillageQuery);
  }, [initialVillageQuery]);

  useEffect(() => {
    if (initialLiveQuery && initialLiveQuery.trim()) {
      setSearchQuery(initialLiveQuery.trim());
      setActiveLiveQuery(initialLiveQuery.trim());
      setSelectedArticleId(null);
    } else {
      setActiveLiveQuery(null);
    }
  }, [initialLiveQuery]);

  useEffect(() => {
    if (initialArticleId) {
      const found = ALL_KNOWLEDGE_ARTICLES.find((a) => a.id === initialArticleId);
      if (found) {
        setSection(found.section);
        setSelectedArticleId(found.id);
      }
    }
  }, [initialArticleId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMORY_VAULT, JSON.stringify(memories));
    } catch {
      // Ignore storage error
    }
  }, [memories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_REQUESTS, JSON.stringify(langRequests));
    } catch {
      // Ignore storage error
    }
  }, [langRequests]);

  const activeArticle: KnowledgeArticle | null = useMemo(
    () =>
      selectedArticleId
        ? ALL_KNOWLEDGE_ARTICLES.find((a) => a.id === selectedArticleId) || null
        : null,
    [selectedArticleId]
  );

  const sectionArticles = useMemo(() => {
    const base =
      section === 'pays'
        ? COUNTRIES_ENTRIES
        : section === 'villes'
        ? CITIES_ENTRIES
        : section === 'metiers'
        ? PROFESSIONS_ENTRIES
        : section === 'histoire'
        ? HISTORY_ENTRIES
        : section === 'nature_univers'
        ? NATURE_UNIVERSE_ENTRIES
        : [];
    const q = searchQuery.trim().toLowerCase();
    return base.filter((art) => {
      if (subFilter !== 'tous' && art.subCategory !== subFilter) return false;
      if (!q) return true;
      return `${art.titleFr} ${art.titleNative || ''} ${art.subtitleFr} ${art.summaryFr} ${art.tags.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [section, searchQuery, subFilter]);

  const availableSubCategories = useMemo(() => {
    const base =
      section === 'pays'
        ? COUNTRIES_ENTRIES
        : section === 'villes'
        ? CITIES_ENTRIES
        : section === 'metiers'
        ? PROFESSIONS_ENTRIES
        : section === 'histoire'
        ? HISTORY_ENTRIES
        : section === 'nature_univers'
        ? NATURE_UNIVERSE_ENTRIES
        : [];
    return Array.from(new Set(base.map((a) => a.subCategory)));
  }, [section]);

  const filteredProverbs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WORLD_PROVERBS.filter((p) => {
      if (subFilter !== 'tous' && p.originGroup !== subFilter) return false;
      if (!q) return true;
      return `${p.textFr} ${p.originalText || ''} ${p.originGroup} ${p.meaningFr}`
        .toLowerCase()
        .includes(q);
    });
  }, [searchQuery, subFilter]);

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LIVING_LANGUAGES.filter((l) => {
      if (langRegionFilter !== 'tous' && l.region !== langRegionFilter) return false;
      if (!q) return true;
      return `${l.nameFr} ${l.nativeName} ${l.countriesFr} ${l.scriptNameFr} ${l.familyFr}`
        .toLowerCase()
        .includes(q);
    });
  }, [langRegionFilter, searchQuery]);

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memTitle.trim() || !memContent.trim()) return;
    const item: MemoryVaultItem = {
      id: `mem-${Date.now()}`,
      category: memCategory,
      title: memTitle.trim(),
      content: memContent.trim(),
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    setMemories((prev) => [item, ...prev]);
    setMemTitle('');
    setMemContent('');
  };

  const handleExportMemories = () => {
    const blob = new Blob([JSON.stringify(memories, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulaar-coffre-souvenirs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitLangRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqLangName.trim()) return;
    const entry: LanguageInterestRequest = {
      id: `lr-${Date.now()}`,
      languageName: reqLangName.trim(),
      regionOrCountry: reqRegion.trim() || 'Non précisé',
      isNativeSpeaker: reqNative,
      note: reqNote.trim(),
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    setLangRequests((prev) => [entry, ...prev]);
    setReqLangName('');
    setReqRegion('');
    setReqNote('');
    setReqSavedMsg(
      'Demande enregistrée dans votre carnet local. Merci pour votre engagement envers la diversité linguistique !'
    );
  };

  const sectionsNav: Array<{
    id: KnowledgeSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'pays', label: 'Pays', icon: Globe },
    { id: 'villes', label: 'Villes & Villages', icon: MapPin },
    { id: 'metiers', label: 'Métiers', icon: Briefcase },
    { id: 'fruits_objets', label: 'Fruits, Légumes & Objets', icon: Apple },
    { id: 'temps_saisons', label: 'Saisons, Jours & Mois', icon: Calendar },
    { id: 'animaux', label: 'Animaux du monde', icon: PawPrint },
    { id: 'histoire', label: 'Histoire', icon: History },
    { id: 'nature_univers', label: 'Nature & Univers', icon: Leaf },
    { id: 'langues', label: 'Langues du monde', icon: Languages },
    { id: 'proverbes', label: 'Proverbes', icon: Quote },
    { id: 'tiindi', label: 'Tiindi', icon: HelpCircle },
    { id: 'dimensions', label: 'L’Univers Pulaar', icon: Layers },
    { id: 'souvenirs', label: 'Coffre aux Souvenirs', icon: Sparkles },
  ];

  return (
    <div className="w-full pb-14 bg-[#FAF5EA] dark:bg-[#071410] min-h-full">
      {/* Illustrated Emerald & Sahel Gold Header Banner */}
      <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#D4B059]/35">
        <img
          src={INCLUSION_LANDSCAPE_IMAGES.sahel}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#06261C]/94 via-[#0D3B2E]/86 to-[#134636]/76"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C675]">
                {isFf
                  ? 'Gannde & Aduna · Naatgol meere'
                  : 'Encyclopédie Universelle & Savoirs du Monde · Accès libre et gratuit'}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF5EA]">
                {isFf ? 'Gannde & Aduna Pulaagu' : 'Savoirs, Peuples & Langues du Monde'}
              </h1>
              <p className="text-xs sm:text-sm text-[#FAF5EA]/88 leading-relaxed">
                Des racines profondes, un monde infini à découvrir — pays, villes et villages, métiers, histoire, sciences, proverbes, Tiindi et langues vivantes de l’humanité.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenMuseum}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-semibold min-h-[42px] whitespace-nowrap self-start md:self-auto shrink-0 hover:brightness-105 transition-all shadow-sm"
            >
              <Frame className="w-4 h-4 shrink-0" />
              <span>Musée Papa Malick Dieng</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          {/* Universal LIVE Search Form (Text + Real Voice Microphone) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = searchQuery.trim();
              if (clean.length >= 2) {
                setMicError('');
                setSelectedArticleId(null);
                setActiveLiveQuery(clean);
              }
            }}
            className="space-y-3 max-w-3xl"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 flex items-center gap-2 rounded-2xl bg-[#07261C]/92 border border-[#D4B059]/55 pe-1.5 focus-within:ring-2 focus-within:ring-[#E5C675] backdrop-blur-xs">
                <Search className="w-5 h-5 text-[#E5C675] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedArticleId(null);
                    if (!e.target.value.trim()) {
                      setActiveLiveQuery(null);
                    }
                  }}
                  placeholder={
                    isFf
                      ? 'Yiylo leydi, golle, daartol, ɓernde, helmere walla naamnal…'
                      : 'Rechercher un pays, un métier, une histoire, une émotion, un mot…'
                  }
                  aria-label="Recherche encyclopédique universelle"
                  className="flex-1 min-w-0 bg-transparent ps-11 pe-2 py-3 text-sm sm:text-base text-[#FAF5EA] placeholder:text-[#FAF5EA]/70 focus:outline-none min-h-[50px]"
                />
                <div className="shrink-0">
                  <MicRecorderButton
                    variantId={variantId || 'fuuta_tooro'}
                    dictationLanguage="auto"
                    uiLanguage={uiLanguage}
                    billingToken={billingToken}
                    onTranscript={(spoken) => {
                      const clean = spoken.trim();
                      if (!clean) return;
                      setMicError('');
                      setSearchQuery(clean);
                      setSelectedArticleId(null);
                      setActiveLiveQuery(clean);
                    }}
                    onError={setMicError}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={searchQuery.trim().length < 2}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-sm font-bold min-h-[50px] whitespace-nowrap hover:brightness-105 disabled:opacity-50 transition-all shadow-sm"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{isFf ? 'Yiylo e direct' : 'Explorer en direct'}</span>
              </button>
            </div>

            {micError && (
              <p className="text-xs text-[#FEE2E2] bg-red-950/70 border border-red-400/40 rounded-xl px-3.5 py-2">
                {micError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#EED285]/90 font-semibold me-1">
                {isFf ? 'Yeru jaawɗo :' : 'Accès rapide :'}
              </span>
              {['Sénégal', 'Forgeron', 'Fouta-Djalon', 'Baobab', 'Sérénité', 'Médecin', 'Tombouctou', 'Japon'].map(
                (topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setMicError('');
                      setSearchQuery(topic);
                      setSelectedArticleId(null);
                      setActiveLiveQuery(topic);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#041C14]/75 hover:bg-[#0D3B2E] border border-[#D4B059]/35 text-[#FAF5EA]/95 hover:text-[#EED285] transition-colors min-h-[38px]"
                  >
                    {topic}
                  </button>
                )
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Section Navigation Bar (44px+ accessible touch targets) */}
      <div className="sticky top-0 z-20 bg-[#FAF5EA]/95 dark:bg-[#071410]/95 backdrop-blur-md border-b border-[#E6DFD1] dark:border-[#1F352C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1.5 overflow-x-auto py-2">
          {sectionsNav.map((tab) => {
            const Icon = tab.icon;
            const active = !activeLiveQuery && section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveLiveQuery(null);
                  setSection(tab.id);
                  setSelectedArticleId(null);
                  setSubFilter('tous');
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C]'
                    : 'text-[#3D4C46] dark:text-[#B4C8BF] hover:bg-[#EFE5D1] dark:hover:bg-[#11261E]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* LIVE UNIVERSAL WIKIPEDIA + WIKIMEDIA COMMONS ENCYCLOPEDIA VIEWER */}
        {activeLiveQuery && (
          <LiveEncyclopediaViewer
            query={activeLiveQuery}
            uiLanguage={uiLanguage}
            variantId={variantId}
            billingToken={billingToken}
            onBack={() => setActiveLiveQuery(null)}
            onSearchTopic={(topic) => {
              setSearchQuery(topic);
              setActiveLiveQuery(topic);
            }}
            onAskInChat={onAskInChat}
          />
        )}

        {/* Quick 1-click Live Wikipedia Launch when user types a query without pressing Enter yet */}
        {!activeLiveQuery && searchQuery.trim().length >= 2 && (
          <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#FAF5EA]/90">
              {isFf
                ? `Yiylo winndannde timmunde e nate HD goongaaje e « ${searchQuery.trim()} »`
                : `Ouvrir la fiche encyclopédique complète et la galerie photo HD en direct pour « ${searchQuery.trim()} »`}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedArticleId(null);
                setActiveLiveQuery(searchQuery.trim());
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[38px] whitespace-nowrap hover:brightness-105"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{isFf ? 'Uddit e Wikipédia & Pulaar' : 'Ouvrir l’article Wikipédia & Pulaar'}</span>
            </button>
          </div>
        )}

        {/* ARTICLE DETAIL VIEW */}
        {!activeLiveQuery && activeArticle && (
          <article className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-6 sm:p-8 space-y-6">
            <button
              type="button"
              onClick={() => setSelectedArticleId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:underline min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>Retour à la liste</span>
            </button>

            <div className="space-y-2 border-b border-[#EFE5D1] dark:border-[#1F352C] pb-5">
              <div className="text-xs font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                {activeArticle.subCategory} · Source : {activeArticle.sourceNote} ({activeArticle.updatedAt})
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                {activeArticle.titleFr}
                {activeArticle.titleNative && (
                  <span className="font-normal text-xl sm:text-2xl text-[#53635C] dark:text-[#9DB2A8] ms-2">
                    ({activeArticle.titleNative})
                  </span>
                )}
              </h2>
              <p className="text-sm text-[#53635C] dark:text-[#9DB2A8]">{activeArticle.subtitleFr}</p>

              <div className="pt-2">
                <SpeechReaderBar
                  id={`article-${activeArticle.id}`}
                  text={`${activeArticle.titleFr}. ${activeArticle.summaryFr} ${activeArticle.bodyParagraphsFr.join(' ')}`}
                  language="fr"
                  uiLanguage={uiLanguage}
                />
              </div>
            </div>

            {/* Key Facts Grid */}
            {activeArticle.keyFacts.length > 0 && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeArticle.keyFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-3.5"
                  >
                    <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-semibold text-[#16231E] dark:text-[#F5F1E8] mt-0.5">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="space-y-4 text-sm sm:text-base text-[#22322B] dark:text-[#E7E3D8] leading-relaxed max-w-3xl">
              <p className="font-medium text-[#0D3B2E] dark:text-[#F3EFE6]">{activeArticle.summaryFr}</p>
              {activeArticle.bodyParagraphsFr.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Deep 5-Tab Encyclopedic Dossier & HD Wikimedia Multi-Photo Gallery */}
            <DeepEncyclopediaTabs
              data={buildArticleDeepData(activeArticle)}
              uiLanguage={uiLanguage}
              variantId={variantId}
              billingToken={billingToken}
              onOpenSubscriptions={onOpenSubscriptions}
              defaultTab="galerie"
            />

            {/* Cross-link to Papa Malick Dieng Virtual Museum when applicable */}
            {activeArticle.linkedArtistSlug && (
              <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#E5C675]">
                    {activeArticle.section === 'metiers'
                      ? 'Découvrez ce métier à travers un artiste pionnier'
                      : 'Artiste Pionnier d’Honneur lié à ce territoire'}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#FAF5EA]">
                    Papa Malick Dieng — L’Âme de la Matière
                  </h3>
                  <p className="text-xs text-[#FAF5EA]/82">
                    Né à Kaolack et vivant à Tambacounda (Sénégal) · Sculpteur, peintre et créateur pluridisciplinaire.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenMuseum}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-semibold min-h-[42px] whitespace-nowrap shrink-0"
                >
                  <Frame className="w-4 h-4" />
                  <span>Ouvrir le Musée Virtuel</span>
                </button>
              </div>
            )}
          </article>
        )}

        {/* EXPLORATEUR MONDIAL DES 195 PAYS DU MONDE */}
        {!activeLiveQuery && !activeArticle && section === 'pays' && (
          <div className="space-y-5">
            <ChapterHeroBanner
              imageKey="zimbabwe"
              eyebrow={isFf ? 'Leyɗeele & Leƴƴi Aduna' : 'Horizons & Nations · 195 États du monde'}
              title={isFf ? 'Leyɗeele & Leƴƴi Aduna' : 'Pays & Peuples du Monde'}
              subtitle={
                isFf
                  ? 'Yiytu 195 leyɗeele aduna oo fof e raayooji mum en, laamorɗe, kaalis, ɗemɗe, daartol e pinal mum en.'
                  : 'Explorez les 195 États souverains d’Afrique, d’Europe, d’Asie, des Amériques et d’Océanie avec drapeaux officiels, photos, monnaies, lecture vocale et traduction en Pulaar.'
              }
              imageAlt="Paysage monumental d’Afrique australe dans la lumière dorée du soir"
            />
            <WorldCountriesExplorer
              uiLanguage={uiLanguage}
              variantId={variantId}
              billingToken={billingToken}
              externalSearchQuery={searchQuery || villageQueryOverride}
              onOpenConverter={onOpenConverter}
              onOpenSubscriptions={onOpenSubscriptions}
              onExploreCountryVillages={(countryOrCapital) => {
                setVillageQueryOverride(countryOrCapital);
                setSection('villes');
                setSelectedArticleId(null);
              }}
            />
          </div>
        )}

        {/* MÉTIERS & SAVOIR-FAIRE COMPLETS (Pulaar + Photos HD + Voix Charon) */}
        {!activeLiveQuery && !activeArticle && section === 'metiers' && (
          <TradesAndCraftsSection
            uiLanguage={uiLanguage}
            variantId={variantId}
            billingToken={billingToken}
            onExploreLiveTopic={(topic) => {
              setSearchQuery(topic);
              setSelectedArticleId(null);
              setActiveLiveQuery(topic);
            }}
            onOpenMuseum={onOpenMuseum}
          />
        )}

        {/* ARTICLE GRID VIEWS (Villes, Histoire, Nature & Univers) */}
        {!activeLiveQuery &&
          !activeArticle &&
          (section === 'villes' ||
            section === 'histoire' ||
            section === 'nature_univers') && (
            <div className="space-y-5">
              {section === 'histoire' && (
                <ChapterHeroBanner
                  imageKey="lalibela"
                  eyebrow="Mémoire des Civilisations"
                  title="Histoire & Grandes Époques du Monde"
                  subtitle="Des royaumes anciens d’Afrique aux grandes civilisations de la Terre, parcourez les repères qui éclairent notre présent."
                  imageAlt="Hauts plateaux et architecture monumentale d’Afrique de l’Est au coucher du soleil"
                />
              )}

              {section === 'nature_univers' && (
                <>
                  <ChapterHeroBanner
                    imageKey="adamaoua"
                    eyebrow="Terre, Vivant & Cosmos"
                    title="Nature, Terroirs, Saisons & Univers"
                    subtitle="Alimentation et produits du terroir, artisanat, saisons, faune sauvage, botanique et ciel étoilé en photographies documentaires."
                    imageAlt="Collines verdoyantes et horizon doré des hautes terres d’Adamaoua"
                  />

                  {/* Curated 7-Theme Documentary Photographic Galleries */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#E5C675]">
                        {isFf
                          ? 'Nate goongaaje winndere (Wikimedia Commons)'
                          : 'Galeries photographiques documentaires du quotidien & du monde'}
                      </h3>
                      <span className="text-xs text-[#53635C] dark:text-[#9DB2A8]">
                        7 univers visuels
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {ADULT_DOCUMENTARY_GALLERIES.map((gal) => (
                        <button
                          key={gal.id}
                          type="button"
                          onClick={() => {
                            setSearchQuery(gal.titleFr.split(',')[0].trim());
                            setSelectedArticleId(null);
                            setActiveLiveQuery(gal.titleFr.split(',')[0].trim());
                          }}
                          className="text-start overflow-hidden rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] flex flex-col justify-between transition-colors"
                        >
                          <WikimediaDocPhoto
                            query={gal.query}
                            fallbackQuery={gal.fallbackQuery}
                            alt={`${gal.category} — ${gal.titleFr}`}
                            fallbackArt={gal.fallbackArt}
                            className="h-36 w-full"
                          />
                          <div className="p-4 space-y-1">
                            <div className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                              {gal.category}
                            </div>
                            <h4 className="font-display text-sm font-bold text-[#0D3B2E] dark:text-[#F5EFE2] leading-snug">
                              {isFf ? gal.titleFf : gal.titleFr}
                            </h4>
                            <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] leading-relaxed">
                              {gal.captionFr}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {section === 'villes' && (
                <div className="space-y-4">
                  <WorldLocalitiesExplorer
                    uiLanguage={uiLanguage}
                    initialQuery={villageQueryOverride || searchQuery}
                    onSaveVillageToMemoryVault={(villageTitle, suggestedSummary) => {
                      setMemCategory('Histoire d’un village');
                      setMemTitle(villageTitle);
                      setMemContent(suggestedSummary);
                      setSection('souvenirs');
                      setSelectedArticleId(null);
                    }}
                  />
                  <div className="pt-2 flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#E5C675]">
                      {isFf
                        ? 'Gure daartol e pinal cuɓaaɗe'
                        : 'Repères culturels et historiques mis en lumière'}
                    </h3>
                    <span className="text-xs text-[#53635C] dark:text-[#9DB2A8] tabular-nums">
                      {CITIES_ENTRIES.length} fiches approfondies
                    </span>
                  </div>
                </div>
              )}

              {availableSubCategories.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubFilter('tous')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[44px] border transition-colors ${
                      subFilter === 'tous'
                        ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                        : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#1F352C]'
                    }`}
                  >
                    Tout ({sectionArticles.length})
                  </button>
                  {availableSubCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSubFilter(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[44px] border transition-colors ${
                        subFilter === cat
                          ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                          : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#1F352C]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sectionArticles.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedArticleId(art.id)}
                    className="overflow-hidden rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] text-start flex flex-col justify-between transition-colors group"
                  >
                    <div className="w-full">
                      <WikimediaDocPhoto
                        query={`${art.titleFr} ${art.tags.slice(0, 2).join(' ')}`.trim()}
                        fallbackQuery={`${art.titleFr} ${art.subCategory}`}
                        alt={art.titleFr}
                        fallbackArt={
                          section === 'histoire'
                            ? 'lalibela'
                            : section === 'villes'
                            ? 'djenne'
                            : 'adamaoua'
                        }
                        className="h-40 w-full"
                        imgClassName="object-cover object-center group-hover:scale-105"
                      />
                      <div className="p-4 sm:p-5 space-y-2">
                        <div className="text-xs font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                          {art.subCategory}
                          {art.linkedArtistSlug ? ' · Relié à Papa Malick Dieng' : ''}
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2] group-hover:text-[#9A7426] dark:group-hover:text-[#E5C675] leading-snug">
                          {art.titleFr}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#53635C] dark:text-[#9DB2A8] line-clamp-3 leading-relaxed">
                          {art.summaryFr}
                        </p>
                      </div>
                    </div>
                    <div className="mx-4 sm:mx-5 mb-4 flex items-center justify-between pt-2.5 border-t border-[#EFE5D1] dark:border-[#1F352C] text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] min-h-[36px]">
                      <span>Explorer la fiche & galerie HD</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        {/* FRUITS, LÉGUMES & OBJETS DU MONDE */}
        {!activeLiveQuery && !activeArticle && section === 'fruits_objets' && (
          <WorldFruitsAndObjectsSection
            uiLanguage={uiLanguage}
            variantId={variantId}
            billingToken={billingToken}
            onExploreLiveTopic={(topic) => {
              setSearchQuery(topic);
              setSelectedArticleId(null);
              setActiveLiveQuery(topic);
            }}
          />
        )}

        {/* SAISONS, JOURS & MOIS DANS TOUTES LES LANGUES */}
        {!activeLiveQuery && !activeArticle && section === 'temps_saisons' && (
          <WorldTimeAndSeasonsSection
            uiLanguage={uiLanguage}
            variantId={variantId}
            billingToken={billingToken}
            onExploreLiveTopic={(topic) => {
              setSearchQuery(topic);
              setSelectedArticleId(null);
              setActiveLiveQuery(topic);
            }}
          />
        )}

        {/* ANIMAUX DU MONDE */}
        {!activeLiveQuery && !activeArticle && section === 'animaux' && (
          <WorldAnimalsSection
            uiLanguage={uiLanguage}
            variantId={variantId}
            billingToken={billingToken}
            onExploreLiveTopic={(topic) => {
              setSearchQuery(topic);
              setSelectedArticleId(null);
              setActiveLiveQuery(topic);
            }}
          />
        )}

        {/* LES LANGUES VIVANTES DE L'HUMANITÉ */}
        {!activeLiveQuery && !activeArticle && section === 'langues' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-6 sm:p-7 space-y-3 shadow-sm">
              <img
                src={INCLUSION_LANDSCAPE_IMAGES.bridge}
                alt="Pont lumineux entre les langues et les cultures du monde"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#06261C]/92 via-[#0D3B2E]/84 to-[#124536]/72"
              />
              <div className="relative z-10 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C675]">
                  Universalité linguistique — Que personne ne soit oublié
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  Les langues vivantes de l’humanité
                </h2>
                <p className="text-xs sm:text-sm text-[#FAF5EA]/88 max-w-3xl leading-relaxed">
                  La langue pulaar demeure le cœur de l’application et devient un pont vers toutes les langues et écritures du monde : langues africaines, européennes, asiatiques, arabes, autochtones, créoles, langues menacées à transmission orale et langues des signes. Aucune traduction ni aucun signe gestuel n’est jamais inventé.
                </p>
                <p className="font-display italic text-base text-[#EED285]">
                  Toutes les langues. Toutes les cultures. Toutes les générations. Une humanité.
                </p>
              </div>
            </div>

            {/* 12 World Writing Systems Showcase */}
            <div className="space-y-3">
              <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                Respect de toutes les écritures du monde ({WORLD_SCRIPTS.length} systèmes pris en charge en Unicode)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {WORLD_SCRIPTS.map((script) => (
                  <div
                    key={script.id}
                    className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-4 space-y-1.5"
                  >
                    <div
                      dir={script.dir}
                      className="text-xl font-bold text-[#0D3B2E] dark:text-[#EED285] leading-snug"
                    >
                      {script.specimen}
                    </div>
                    <div className="text-xs font-semibold text-[#16231E] dark:text-[#F5F1E8]">
                      {script.nameFr}
                    </div>
                    <div className="text-[11px] text-[#53635C] dark:text-[#9DB2A8] leading-snug">
                      {script.languagesExampleFr} · Sens : {script.dir === 'rtl' ? 'Droite → Gauche' : 'Gauche → Droite'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Filter by World Region */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLangRegionFilter('tous')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[36px] border ${
                    langRegionFilter === 'tous'
                      ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                      : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#1F352C]'
                  }`}
                >
                  Toutes les régions ({LIVING_LANGUAGES.length})
                </button>
                {(Object.keys(LANGUAGE_REGION_LABELS) as LanguageWorldRegion[]).map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setLangRegionFilter(reg)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[36px] border ${
                      langRegionFilter === reg
                        ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                        : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#1F352C]'
                    }`}
                  >
                    {LANGUAGE_REGION_LABELS[reg]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLanguages.map((lang) => (
                  <article
                    key={lang.id}
                    className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                          {LANGUAGE_REGION_LABELS[lang.region]} · {VITALITY_LABELS[lang.vitality]}
                        </div>
                        <h4 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                          {lang.nameFr}
                        </h4>
                        <div dir={lang.dir} className="text-sm font-medium text-[#53635C] dark:text-[#9DB2A8]">
                          {lang.nativeName}
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#0D3B2E] dark:text-[#EED285] shrink-0">
                        {lang.pulaarSupport === 'interface_active'
                          ? 'Interface active'
                          : lang.pulaarSupport === 'reference_verifiee'
                          ? 'Référence vérifiée'
                          : 'Intégration prévue'}
                      </span>
                    </div>

                    <p className="text-xs text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                      {lang.historyAndHeritageFr}
                    </p>

                    <div className="text-[11px] text-[#53635C] dark:text-[#9DB2A8] space-y-1">
                      <div>
                        <strong>Régions :</strong> {lang.countriesFr}
                      </div>
                      <div>
                        <strong>Écriture :</strong> {lang.scriptNameFr}
                      </div>
                    </div>

                    {lang.verifiedGreeting && (
                      <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] px-3.5 py-2.5 text-xs">
                        <div dir={lang.dir} className="font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                          « {lang.verifiedGreeting.phrase} »
                        </div>
                        <div className="text-[#44544D] dark:text-[#B4C8BF] mt-0.5">
                          {lang.verifiedGreeting.meaningFr} ·{' '}
                          <span className="italic">
                            {lang.verifiedGreeting.authenticity === 'locuteur_natif'
                              ? 'Validé par locuteur natif'
                              : 'Référence vérifiée'}
                          </span>
                        </div>
                      </div>
                    )}

                    <p className="text-[11px] text-[#53635C] dark:text-[#9DB2A8] pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                      {lang.preservationNoteFr}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Request a Language / Native Speaker Preservation Contribution */}
            <form
              onSubmit={handleSubmitLangRequest}
              className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-6 space-y-4"
            >
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                  Proposer une langue ou contribuer en tant que locuteur natif
                </h3>
                <p className="text-xs text-[#53635C] dark:text-[#9DB2A8]">
                  Votre langue maternelle, régionale, autochtone, créole ou langue des signes n’est pas encore disponible ? Signalez votre intérêt pour préparer son intégration authentique.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={reqLangName}
                  onChange={(e) => setReqLangName(e.target.value)}
                  placeholder="Nom de la langue (ex. Sérère, Diola, Kabyle, Breton…)"
                  className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-xs min-h-[42px]"
                />
                <input
                  type="text"
                  value={reqRegion}
                  onChange={(e) => setReqRegion(e.target.value)}
                  placeholder="Pays, région ou village"
                  className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-xs min-h-[42px]"
                />
              </div>
              <textarea
                rows={2}
                value={reqNote}
                onChange={(e) => setReqNote(e.target.value)}
                placeholder="Expressions authentiques, souhaits de préservation ou remarques (facultatif)"
                className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-xs"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#3D4C46] dark:text-[#B4C8BF]">
                  <input
                    type="checkbox"
                    checked={reqNative}
                    onChange={(e) => setReqNative(e.target.checked)}
                    className="rounded"
                  />
                  <span>Je suis locuteur natif / signeur natif volontaire pour aider à valider</span>
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[40px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Enregistrer ma proposition</span>
                </button>
              </div>
              {reqSavedMsg && (
                <p className="text-xs font-medium text-[#0D3B2E] dark:text-[#EED285]">{reqSavedMsg}</p>
              )}
              {langRequests.length > 0 && (
                <div className="pt-3 border-t border-[#EFE5D1] dark:border-[#1F352C] space-y-2">
                  <div className="text-xs font-semibold text-[#53635C] dark:text-[#9DB2A8]">
                    Vos propositions enregistrées ({langRequests.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {langRequests.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] px-3 py-1.5 text-xs flex items-center gap-2"
                      >
                        <span className="font-semibold text-[#0D3B2E] dark:text-[#F5EFE2]">
                          {r.languageName}
                        </span>
                        <span className="text-[#53635C] dark:text-[#9DB2A8]">· {r.regionOrCountry}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        )}

        {/* PROVERBES & SAGESSES DU MONDE */}
        {!activeLiveQuery && !activeArticle && section === 'proverbes' && (
          <div className="space-y-5">
            <ChapterHeroBanner
              imageKey="oasis"
              eyebrow="Paroles des Aînés"
              title="Proverbes & Sagesses du Monde"
              subtitle="Écoutez ou lisez la sagesse transmise d’âge en âge, du Fouta aux oasis du Maghreb, d’Europe, d’Asie et des Amériques."
              imageAlt="Oasis paisible baignée de lumière dorée au crépuscule"
            />
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  'tous',
                  'Pulaar / Peul',
                  'Afrique de l’Ouest',
                  'Maghreb & Monde arabe',
                  'Europe',
                  'Asie',
                  'Amériques',
                ] as const
              ).map((origin) => (
                <button
                  key={origin}
                  type="button"
                  onClick={() => setSubFilter(origin)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[36px] border ${
                    subFilter === origin
                      ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                      : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#1F352C]'
                  }`}
                >
                  {origin === 'tous' ? `Tous (${WORLD_PROVERBS.length})` : origin}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProverbs.map((prov) => (
                <article
                  key={prov.id}
                  className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-5 space-y-3"
                >
                  <div className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                    {prov.originGroup} · {prov.originDetail}
                  </div>
                  {prov.originalText && (
                    <p className="font-display italic text-base text-[#0D3B2E] dark:text-[#EED285]">
                      « {prov.originalText} »
                    </p>
                  )}
                  <h3 className="font-display text-xl font-bold text-[#16231E] dark:text-[#F5EFE2] leading-snug">
                    « {prov.textFr} »
                  </h3>
                  <p className="text-xs text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                    {prov.meaningFr}
                  </p>
                  <p className="text-xs text-[#0D3B2E] dark:text-[#A7D7C5] font-medium">
                    Leçon de vie : {prov.lifeLessonFr}
                  </p>
                  <div className="pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                    <SpeechReaderBar
                      id={`prov-${prov.id}`}
                      text={`${prov.textFr}. ${prov.meaningFr}`}
                      language="fr"
                      uiLanguage={uiLanguage}
                      compact
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TIINDI — DEVINETTES & SAGESSES */}
        {!activeLiveQuery && !activeArticle && section === 'tiindi' && (
          <div className="space-y-6">
            <ChapterHeroBanner
              imageKey="heritage"
              eyebrow="Veillées & Esprit d’Observation"
              title="Tiindi — Devinettes & Sagesses"
              subtitle="Prenez votre temps, réfléchissez seul ou en famille, affichez un indice ou révélez la réponse. Aucun chronomètre imposé."
              imageAlt="Atmosphère chaleureuse de transmission culturelle et de veillée"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeaturedTiindiIndex((prev) => (prev + 1 + Math.floor(Math.random() * (TIINDI_RIDDLES.length - 1))) % TIINDI_RIDDLES.length);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[42px] whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4" />
                <span>Tirer une autre devinette</span>
              </button>
            </div>

            {/* Featured Interactive Tiindi Card */}
            {(() => {
              const r = TIINDI_RIDDLES[featuredTiindiIndex];
              const revealed = Boolean(revealedTiindiIds[r.id]);
              const showHint = Boolean(tiindiHintIds[r.id]);
              return (
                <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-6 space-y-4">
                  <div className="text-xs font-medium text-[#E5C675]">
                    Devinette mise en avant · {r.category} · {r.level} · {r.originNote}
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                    « {r.questionFr} »
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setTiindiHintIds((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#FAF5EA]/12 hover:bg-[#FAF5EA]/20 text-xs font-semibold min-h-[40px]"
                    >
                      {showHint ? 'Masquer l’indice' : 'Voir un indice'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedTiindiIds((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EED285] text-[#06261C] text-xs font-semibold min-h-[40px]"
                    >
                      {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{revealed ? 'Masquer la réponse' : 'Révéler la réponse'}</span>
                    </button>
                    <SpeechReaderBar
                      id={`tiindi-featured-${r.id}`}
                      text={revealed ? `${r.questionFr} Réponse : ${r.answerFr}. ${r.lessonFr}` : r.questionFr}
                      language="fr"
                      uiLanguage={uiLanguage}
                      compact
                    />
                  </div>
                  {showHint && !revealed && (
                    <p className="text-xs text-[#EED285] italic">Indice : {r.hintFr}</p>
                  )}
                  {revealed && (
                    <div className="rounded-xl bg-[#0D3B2E] border border-[#D4B059]/40 p-4 space-y-1">
                      <div className="font-display text-xl font-bold text-[#EED285]">
                        Réponse : {r.answerFr}
                        {r.answerPulaar ? ` (${r.answerPulaar})` : ''}
                      </div>
                      <p className="text-xs text-[#FAF5EA]/85">{r.lessonFr}</p>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Complete Tiindi Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TIINDI_RIDDLES.map((r) => {
                const revealed = Boolean(revealedTiindiIds[r.id]);
                return (
                  <article
                    key={r.id}
                    className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-5 space-y-3"
                  >
                    <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                      {r.category} · {r.level}
                    </div>
                    <p className="text-sm font-medium text-[#16231E] dark:text-[#F5EFE2] leading-relaxed">
                      {r.questionFr}
                    </p>
                    {revealed ? (
                      <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-3 space-y-1">
                        <div className="text-sm font-bold text-[#0D3B2E] dark:text-[#EED285]">
                          {r.answerFr} {r.answerPulaar ? `· ${r.answerPulaar}` : ''}
                        </div>
                        <p className="text-xs text-[#53635C] dark:text-[#9DB2A8]">{r.lessonFr}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] italic">
                        Indice : {r.hintFr}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedTiindiIds((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:underline min-h-[36px]"
                      >
                        {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{revealed ? 'Masquer' : 'Voir la réponse'}</span>
                      </button>
                      <SpeechReaderBar
                        id={`tiindi-${r.id}`}
                        text={r.questionFr}
                        language="fr"
                        uiLanguage={uiLanguage}
                        compact
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* L'UNIVERS DE DÉCOUVERTES Pulaagu */}
        {!activeLiveQuery && !activeArticle && section === 'dimensions' && (
          <div className="space-y-6">
            <ChapterHeroBanner
              imageKey="sahel"
              eyebrow="Grand Voyage Culturel"
              title="L’Univers de Découvertes Pulaagu"
              subtitle="Au-delà des frontières, des générations et du temps — choisissez une porte illustrée pour explorer tous les savoirs."
              imageAlt="Horizon doré du Sahel au coucher du soleil"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PULAAR_TEN_DIMENSIONS.map((dim) => {
                const artKey = DIMENSION_ARTWORK_KEYS[dim.number] || 'sahel';
                return (
                  <button
                    key={dim.number}
                    type="button"
                    onClick={() => {
                      if (dim.targetSection) {
                        setSection(dim.targetSection);
                      } else if (dim.number === 7) {
                        onOpenTools();
                      } else if (dim.number === 9) {
                        onOpenAccessibility();
                      }
                    }}
                    className="rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] text-start transition-all group shadow-xs"
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={INCLUSION_LANDSCAPE_IMAGES[artKey]}
                        alt={dim.titleFr}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#06261C]/90 via-[#06261C]/35 to-transparent"
                      />
                      <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EED285]">
                            {dim.subtitleFr}
                          </div>
                          <h3 className="font-display text-xl font-bold text-[#FAF5EA] leading-snug">
                            {dim.titleFr}
                          </h3>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-[#EED285]/90 text-[#06261C] flex items-center justify-center shrink-0 group-hover:bg-[#EED285] transition-colors">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-xs sm:text-sm text-[#3D4C46] dark:text-[#B4C8BF] leading-relaxed">
                        {dim.descriptionFr}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* COFFRE AUX SOUVENIRS PERSONNELS (100% privé local) */}
        {!activeLiveQuery && !activeArticle && section === 'souvenirs' && (
          <div className="space-y-6">
            <ChapterHeroBanner
              imageKey="manuscript"
              eyebrow="Mémoire Familiale Privée"
              title="Coffre aux Souvenirs Personnels"
              subtitle="Préservez en toute confidentialité sur votre appareil l’histoire de vos aînés, les proverbes de votre famille, les récits de votre village et vos recettes."
              imageAlt="Manuscrit chaleureux baigné de lumière dorée"
            />
            <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                    Ajouter un souvenir à mon coffre
                  </h2>
                  <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] mt-1">
                    Enregistré uniquement sur votre appareil, exportable ou supprimable à tout moment.
                  </p>
                </div>
                {memories.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportMemories}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4B059]/50 text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285] min-h-[40px]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Exporter (.json)</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleAddMemory} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={memTitle}
                    onChange={(e) => setMemTitle(e.target.value)}
                    placeholder="Titre du souvenir ou du récit familial"
                    className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-xs min-h-[42px]"
                  />
                  <select
                    value={memCategory}
                    onChange={(e) =>
                      setMemCategory(e.target.value as MemoryVaultItem['category'])
                    }
                    className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-xs min-h-[42px]"
                  >
                    <option value="Souvenir de famille">Souvenir de famille</option>
                    <option value="Proverbe familial">Proverbe familial</option>
                    <option value="Histoire d’un village">Histoire d’un village</option>
                    <option value="Recette ou métier">Recette ou métier transmis</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={memContent}
                  onChange={(e) => setMemContent(e.target.value)}
                  placeholder="Écrivez librement votre souvenir à préserver…"
                  className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3.5 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[42px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Garder dans mon coffre privé</span>
                </button>
              </form>
            </div>

            {memories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D9CEB8] dark:border-[#244237] p-8 text-center text-xs text-[#53635C] dark:text-[#9DB2A8]">
                Votre Coffre aux Souvenirs est vide pour le moment. Tout ce que vous y enregistrez reste privé sur cet appareil et peut être exporté ou supprimé à tout moment.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {memories.map((mem) => (
                  <article
                    key={mem.id}
                    className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                          {mem.category} · {mem.createdAt}
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                          {mem.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        aria-label="Supprimer ce souvenir"
                        onClick={() =>
                          setMemories((prev) => prev.filter((item) => item.id !== mem.id))
                        }
                        className="p-1.5 rounded-lg text-[#53635C] hover:text-red-700 dark:text-[#9DB2A8] dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-[#2D3E37] dark:text-[#D5DFDA] whitespace-pre-line leading-relaxed">
                      {mem.content}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
