// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Camera,
  Database,
  Feather,
  Globe,
  Landmark,
  MapPin,
  MessageSquare,
  Users,
  X,
} from 'lucide-react';
import { CultureWorkspace } from './CultureWorkspace';
import { TinndiWorkspace } from './TinndiWorkspace';
import {
  DeepEncyclopediaTabs,
  type DeepEncyclopediaData,
  type GalleryPhotoItem,
} from './DeepEncyclopediaSheet';
import { type HeritageSceneKey } from './heritage/HeritagePanoramicIllustration';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import {
  CountryEmblematicPhoto,
  CountryPhotoGallery,
  getOfficialFlagUrl,
} from './CountryEmblematicMedia';
import { SpeechReaderBar } from './SpeechReaderBar';
import { SpeakButton } from './VoiceControls';
import { AlassaneKonteCard } from './AlassaneKonteCard';
import { FounderHonourSection } from './FounderHonourSection';
import { HistoricalFulaniDescriptions } from './HistoricalFulaniDescriptions';
import {
  PAPA_MALICK_DIENG_IMAGES,
  PAPA_MALICK_DIENG_PROFILE,
} from '../data/papaMalickDieng';
import type { WorldCountryRecord } from './WorldCountriesExplorer';
import heroSahelImg from '../assets/images/pulaar_hero_sahel_1795496129684.jpg';
import heritagePhotoImg from '../assets/images/pulaar_heritage_tinndi_1795496129976.jpg';
import westDjenneImg from '../assets/images/africa_west_djenne_sahel_1795500429244.jpg';
import northOasisImg from '../assets/images/africa_north_oasis_heritage_1795500431668.jpg';
import centralAdamaouaImg from '../assets/images/africa_central_adamaoua_hills_1795500430366.jpg';
import eastLalibelaImg from '../assets/images/africa_east_lalibela_highlands_1795500429962.jpg';
import southZimbabweImg from '../assets/images/africa_south_great_zimbabwe_1795500430076.jpg';
import type { UILanguage } from '../types/pulaar';

export type AfricaRegionId = 'west' | 'north' | 'central' | 'east' | 'south';

interface HeritageHubWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  corpusCount: number;
  favoritesCount: number;
  initialRegion?: AfricaRegionId;
  onOpenCorpus: () => void;
  onOpenFavorites: () => void;
  onShareAncestorMemory: (sourceText: string, pulaarText: string) => void;
  onAskInChat: (prompt: string) => void;
  onOpenSubscriptions?: () => void;
  onOpenOpenLetter?: () => void;
  onOpenMuseum?: () => void;
}

type HeritageSection = 'africa' | 'roots' | 'tinndi';

interface AfricaPlaceCard {
  id: HeritageSceneKey;
  region: AfricaRegionId;
  country: string;
  title: string;
  subtitle: string;
  details: string;
  languages: string;
  caption: string;
  chatPrompt: string;
  img?: string;
  imgPos?: string;
}

const AFRICA_PLACES: AfricaPlaceCard[] = [
  {
    id: 'fuuta-tooro',
    region: 'west',
    country: 'Sénégal & Mauritanie',
    title: 'Vallée du Fuuta Tooro',
    subtitle: 'Berceau historique du pulaar, fleuve Sénégal et mémoire des aïeux',
    details:
      'Terre d’érudition, de poésie orale, de Pulaaku / Pulaagu et d’histoire Pullo / Puuloh / Fulɓe / Peulh le long du fleuve Sénégal, du Tekrour à l’Almamyat.',
    languages: 'Pulaar · Arabe · Français',
    caption: 'Fleuve Sénégal et baobabs au coucher du soleil, vallée du Fuuta Tooro.',
    chatPrompt:
      'Raconte-moi l’histoire et la richesse culturelle de la vallée du Fuuta Tooro (Sénégal et Mauritanie).',
    img: heroSahelImg,
    imgPos: 'object-center',
  },
  {
    id: 'mali-djenne',
    region: 'west',
    country: 'Mali',
    title: 'Djenné & Macina',
    subtitle: 'Grande Mosquée en banco, manuscrits et cultures du fleuve Niger',
    details:
      'Cités emblématiques d’Afrique de l’Ouest reliant la Grande Mosquée en terre crue de Djenné, le fleuve Niger et les traditions peules du Macina.',
    languages: 'Fulfulde · Bambara · Songhaï',
    caption: 'Grande Mosquée en banco de Djenné au coucher du soleil, Mali.',
    chatPrompt:
      'Présente-moi le patrimoine de Djenné, Tombouctou et du Macina au Mali.',
    img: westDjenneImg,
    imgPos: 'object-center',
  },
  {
    id: 'guinee-fouta-djalon',
    region: 'west',
    country: 'Guinée',
    title: 'Hauts plateaux du Fouta-Djalon',
    subtitle: 'Montagnes verdoyantes, cascades, baobab sacré et tradition littéraire pular',
    details:
      'Château d’eau de l’Afrique de l’Ouest, foyer historique d’érudition, de chutes d’eau majestueuses et de poésie classique en langue pular.',
    languages: 'Pular · Malinké · Soussou',
    caption: 'Montagnes verdoyantes, cascades et grand baobab des hauts plateaux du Fouta-Djalon.',
    chatPrompt:
      'Fais-moi découvrir le Fouta-Djalon en Guinée : paysages, histoire et langue pular.',
  },
  {
    id: 'afrique-nord-oasis',
    region: 'north',
    country: 'Maroc · Tunisie · Égypte · Algérie',
    title: 'Oasis, médinas & routes transsahariennes',
    subtitle: 'Patrimoine architectural, bibliothèques anciennes et palmeraies',
    details:
      'De Fès et Kairouan jusqu’à la vallée du Nil : échanges savants transsahariens, arts géométriques, musique et sciences.',
    languages: 'Arabe · Amazigh',
    caption: 'Architecture ciselée d’Afrique du Nord ouvrant sur une palmeraie et les dunes.',
    chatPrompt:
      'Explique les grands liens historiques et culturels entre l’Afrique du Nord et l’Afrique sahélienne.',
    img: northOasisImg,
    imgPos: 'object-center',
  },
  {
    id: 'algerie-tassili',
    region: 'north',
    country: 'Sahara central & Algérie',
    title: 'Tassili n’Ajjer & mémoire pastorale',
    subtitle: 'Art rupestre millénaire, arches de grès et anciens peuples pasteurs du Sahara',
    details:
      'Fresques rupestres et arches rocheuses du Tassili n’Ajjer témoignant d’un Sahara verdoyant, des troupeaux anciens et des liens millénaires entre le Nord et le Sahel.',
    languages: 'Amazigh · Arabe · Touareg',
    caption: 'Arches de grès doré et gravures rupestres pastorales du Tassili n’Ajjer.',
    chatPrompt:
      'Parle-moi de l’art rupestre du Tassili n’Ajjer et des anciens peuples pasteurs du Sahara.',
  },
  {
    id: 'cameroun-adamaoua',
    region: 'central',
    country: 'Cameroun & Tchad',
    title: 'Plateaux de l’Adamaoua',
    subtitle: 'Hauts plateaux verdoyants, cultures fulfulde et arts d’Afrique centrale',
    details:
      'Un trait d’union majestueux entre les savanes pastorales, les chefferies historiques et les communautés fulfulde d’Afrique centrale.',
    languages: 'Fulfulde · Français · Arabe tchadien',
    caption: 'Collines verdoyantes et brumes matinales des plateaux de l’Adamaoua.',
    chatPrompt:
      'Présente la culture fulfulde et les paysages de l’Adamaoua au Cameroun et du Tchad.',
    img: centralAdamaouaImg,
    imgPos: 'object-center',
  },
  {
    id: 'bassin-congo',
    region: 'central',
    country: 'Gabon · Congo · RDC',
    title: 'Arts & savoirs du Bassin du Congo',
    subtitle: 'Forêt équatoriale, fleuve majestueux, sculptures et polyphonies',
    details:
      'Forêts millénaires, fleuve Congo miroitant au coucher du soleil, traditions vestimentaires, arts sculptés et musiques reconnues dans le monde.',
    languages: 'Lingala · Fang · Kikongo · Français',
    caption: 'Forêt équatoriale verdoyante et pirogue sur le fleuve du Bassin du Congo.',
    chatPrompt:
      'Fais-moi découvrir le patrimoine culturel et naturel du Bassin du Congo.',
  },
  {
    id: 'ethiopie-lalibela',
    region: 'east',
    country: 'Éthiopie',
    title: 'Hauts plateaux & Lalibela',
    subtitle: 'Patrimoine monolithique taillé dans le roc et histoire millénaire',
    details:
      'Foyer historique majeur d’Afrique de l’Est, célèbre pour son architecture sculptée dans la roche volcanique, son écriture ancienne et ses hauts plateaux.',
    languages: 'Amharique · Oromo · Tigrigna',
    caption: 'Patrimoine taillé dans la roche au cœur des hauts plateaux d’Éthiopie.',
    chatPrompt:
      'Raconte-moi l’histoire et le patrimoine architectural de l’Éthiopie, notamment Lalibela et Axoum.',
    img: eastLalibelaImg,
    imgPos: 'object-center',
  },
  {
    id: 'zanzibar-kenya',
    region: 'east',
    country: 'Tanzanie & Kenya',
    title: 'Côte swahilie & grands espaces',
    subtitle: 'Portes sculptées de Stone Town (Zanzibar), boutres et océan Indien',
    details:
      'De Stone Town à Zanzibar aux côtes de l’océan Indien et aux savanes d’Afrique de l’Est : portes sculptées cloutées de laiton, navigation ancienne et langue swahilie.',
    languages: 'Swahili · Anglais',
    caption: 'Porte sculptée de Zanzibar (Stone Town) ouvrant sur l’océan Indien et les boutres swahilis.',
    chatPrompt:
      'Présente la culture swahilie, Zanzibar et la diversité de l’Afrique de l’Est.',
  },
  {
    id: 'grand-zimbabwe',
    region: 'south',
    country: 'Zimbabwe',
    title: 'Grand Zimbabwe',
    subtitle: 'Cité monumentale de granit d’Afrique australe',
    details:
      'Murailles de pierre assemblées sans mortier entre le XIe et le XVe siècle, chef-d’œuvre d’ingénierie et d’histoire d’Afrique australe.',
    languages: 'Shona · Ndébélé · Anglais',
    caption: 'Enceinte de granit du Grand Zimbabwe au lever du soleil.',
    chatPrompt:
      'Explique l’histoire et l’architecture de la cité ancienne du Grand Zimbabwe.',
    img: southZimbabweImg,
    imgPos: 'object-center',
  },
  {
    id: 'namibie-afrique-sud',
    region: 'south',
    country: 'Namibie & Afrique du Sud',
    title: 'Terres australes & diversité linguistique',
    subtitle: 'Dunes dorées de Sossusvlei, Montagne de la Table et arts vivants',
    details:
      'Des dunes rouges de Namibie jusqu’au Cap : patrimoines oraux, musiques chorales et diversité linguistique remarquable.',
    languages: 'Zoulou · Xhosa · Anglais · Khoïsan',
    caption: 'Dunes rouges de Namibie, arbre carquois et silhouette de la Montagne de la Table au soleil couchant.',
    chatPrompt:
      'Fais-moi découvrir les paysages et les cultures d’Afrique australe (Namibie et Afrique du Sud).',
  },
];

const HERITAGE_SITE_WIKIMEDIA_QUERIES: Record<HeritageSceneKey, { primary: string; fallback: string }> = {
  'fuuta-tooro': { primary: 'Senegal River Fouta Toro Podor Matam', fallback: 'Senegal River village baobab' },
  'mali-djenne': { primary: 'Great Mosque of Djenne Mali architecture', fallback: 'Djenne Mali Niger River Macina' },
  'guinee-fouta-djalon': { primary: 'Fouta Djallon Guinea mountains waterfall', fallback: 'Dalaba Labe Guinea landscape' },
  'afrique-nord-oasis': { primary: 'Fes medina Morocco Kairouan oasis', fallback: 'Maghreb architecture palm oasis' },
  'algerie-tassili': { primary: 'Tassili n Ajjer rock art Algeria Sahara', fallback: 'Tassili Sahara sandstone arches' },
  'cameroun-adamaoua': { primary: 'Adamawa Cameroon highlands Ngaoundere', fallback: 'North Cameroon savanna landscape' },
  'bassin-congo': { primary: 'Congo River rainforest pirogue Gabon', fallback: 'Congo Basin forest culture' },
  'ethiopie-lalibela': { primary: 'Lalibela rock hewn churches Ethiopia', fallback: 'Ethiopian highlands Axum architecture' },
  'zanzibar-kenya': { primary: 'Stone Town Zanzibar carved door dhow', fallback: 'Zanzibar Swahili coast Tanzania' },
  'grand-zimbabwe': { primary: 'Great Zimbabwe ruins stone walls', fallback: 'Zimbabwe granite heritage monument' },
  'namibie-afrique-sud': { primary: 'Sossusvlei Namibia dunes Table Mountain Cape Town', fallback: 'Namibia South Africa landscape' },
};

function buildHeritageDeepData(place: AfricaPlaceCard): DeepEncyclopediaData {
  const wm = HERITAGE_SITE_WIKIMEDIA_QUERIES[place.id] || {
    primary: `${place.title} ${place.country}`,
    fallback: place.country,
  };
  const initialPhotos: GalleryPhotoItem[] = place.img
    ? [
        {
          id: `local-${place.id}`,
          title: place.title,
          url: place.img,
          thumbUrl: place.img,
          caption: place.caption,
          author: 'Collection éditoriale Pulaagu',
          license: 'Patrimoine Pulaagu',
          category: 'Paysage',
        },
      ]
    : [];

  const langTokens = place.languages
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    subjectId: `heritage-${place.id}`,
    title: place.title,
    regionLabel: `${place.country} · Patrimoine vivant`,
    historyParagraphs: [
      place.details,
      `Situé au cœur de ${place.country}, le foyer historique de « ${place.title} » illustre la continuité des civilisations africaines entre mémoire orale, architecture adaptée au territoire et échanges savants de longue distance.`,
      `Les voyageurs, chercheurs et familles y découvrent des repères majeurs transmis de génération en génération : récits des fondateurs, savoir-faire bâtisseurs, routes fluviales ou caravanières et hospitalité codifiée.`,
    ],
    languagesIntro: `Autour de ${place.title} (${place.country}), plusieurs langues vivantes se répondent dans les salutations, la poésie orale, les marchés et l’enseignement traditionnel.`,
    dialectsList: langTokens.map((lang, i) => ({
      name: lang,
      detail:
        i === 0
          ? `Langue emblématique de la mémoire orale, des récits historiques et de la vie quotidienne dans l’espace de ${place.title}.`
          : `Langue sœur parlée dans les échanges commerciaux, les alliances familiales et les chants communautaires de ${place.country}.`,
    })),
    craftsItems: [
      {
        title: `Architecture & arts bâtisseurs de ${place.title}`,
        detail: `Techniques ancestrales mettant en valeur les matériaux locaux (terre crue, pierre taillée, bois sculpté ou fibres tressées) pensées pour durer et respecter le climat.`,
      },
      {
        title: 'Textiles, parures & objets transmis',
        detail: `Tissages manuels, bijouterie traditionnelle, calebasses gravées et instruments de musique façonnés par les familles d’artisans de ${place.country}.`,
      },
    ],
    gastronomyItems: [
      {
        title: `Table conviviale & produits du terroir (${place.country})`,
        detail: `Céréales locales, plats mijotés aux herbes et épices régionales partagés en famille autour des grands moments de réception et de fête.`,
      },
      {
        title: 'Boissons traditionnelles & accueil des hôtes',
        detail: `Infusions naturelles, lait frais ou caillé, jus de fruits locaux et rituels de thé ou café symbolisant le respect et la fraternité.`,
      },
    ],
    proverbs: [
      {
        original: 'Ko ɓooyii ko anndaa — Ce qui traverse le temps demeure une lumière.',
        french: 'Connaître le chemin de ses ancêtres éclaire les pas de la génération qui vient.',
        meaning: `Proverbe de transmission qui résume l’esprit de ${place.title} : honorer la mémoire pour construire l’avenir avec dignité.`,
        pulaarEcho: 'Anndude ɗaɗi mum ko laawol yeeso.',
      },
      {
        original: 'Teddungal ko nguurndam — La dignité et l’hospitalité fondent la vie commune.',
        french: 'L’accueil bienveillant transforme l’étranger en frère de route.',
        meaning: `Un principe partagé dans toute la région de ${place.country}, au cœur des valeurs du Pulaaku / Pulaagu et des traditions africaines.`,
        pulaarEcho: 'Teddungal e munyal ina moƴƴina renndo.',
      },
    ],
    wikimediaQuery: wm.primary,
    wikimediaFallbackQuery: wm.fallback,
    initialPhotos,
  };
}

interface RootTopic {
  id: string;
  title: string;
  subtitle: string;
  action: 'culture' | 'tinndi' | 'chat';
  chatPrompt?: string;
}

const HERITAGE_TOPICS: RootTopic[] = [
  {
    id: 'histoire-africaine',
    title: 'Histoire africaine',
    subtitle: 'Royaumes, empires, routes du savoir et civilisations du continent',
    action: 'chat',
    chatPrompt:
      'Donne-moi un panorama clair et fiable des grands royaumes et foyers de savoir de l’histoire africaine.',
  },
  {
    id: 'fuuta-tooro',
    title: 'Fuuta Tooro',
    subtitle: 'Vallée du fleuve Sénégal, Tekrour, Almamyat et identité haalpulaar',
    action: 'chat',
    chatPrompt:
      'Explique l’histoire du Fuuta Tooro, ses repères majeurs et sa place dans la langue pulaar.',
  },
  {
    id: 'ancetres',
    title: 'Nos ancêtres',
    subtitle: 'Transmission familiale, respect des aînés et mémoire des générations',
    action: 'tinndi',
  },
  {
    id: 'griots',
    title: 'Griots & Awluɓe',
    subtitle: 'Gardiens de la parole, généalogies, hoddu et poésie chantée',
    action: 'chat',
    chatPrompt:
      'Quel est le rôle des griots (Awluɓe / Maabuuɓe) dans la culture peule et ouest-africaine ?',
  },
  {
    id: 'personnages',
    title: 'Personnages historiques',
    subtitle: 'Érudits, bâtisseurs, poètes et grandes figures africaines',
    action: 'chat',
    chatPrompt:
      'Présente plusieurs grandes figures historiques du Fuuta Tooro et d’Afrique de l’Ouest.',
  },
  {
    id: 'arts',
    title: 'Arts & artisanat',
    subtitle: 'Tissage, calebasses gravées, parures d’ambre et architecture',
    action: 'chat',
    chatPrompt:
      'Décris les grands arts traditionnels peuls et africains : tissage, calebasses, bijoux et musique.',
  },
  {
    id: 'traditions',
    title: 'Traditions & Pulaaku / Pulaagu',
    subtitle: 'Hospitalité (teddungal), patience (munyal), dignité et proverbes',
    action: 'culture',
  },
  {
    id: 'mosquees',
    title: 'Mosquées historiques',
    subtitle: 'Architecture sahélienne de terre, foyers d’enseignement et spiritualité',
    action: 'chat',
    chatPrompt:
      'Parle-moi des mosquées historiques du Sahel et du Fuuta Tooro et de leur architecture.',
  },
  {
    id: 'noms-famille',
    title: 'Noms de famille (Jettooɗe)',
    subtitle: 'Ba, Diallo, Barry, Sow, Konte, Tall, Sy, Kane et parentés à plaisanterie',
    action: 'chat',
    chatPrompt:
      'Explique la signification et les liens entre les grands noms de famille peuls (Jettooɗe : Ba, Diallo, Barry, Sow, Konte, Tall, Sy, Kane…).',
  },
  {
    id: 'tinndi',
    title: 'TINNDI',
    subtitle: 'Contes du soir, fables transmises et sagesse racontée en pulaar',
    action: 'tinndi',
  },
];

const REGION_LABELS: Record<UILanguage, Record<AfricaRegionId, string>> = {
  fr: {
    west: 'Ouest',
    north: 'Nord',
    central: 'Centrale',
    east: 'Est',
    south: 'Australe',
  },
  ff: {
    west: 'Hirnaange',
    north: 'Rewo',
    central: 'Hakkunde',
    east: 'Fuɗnaange',
    south: 'Worgo',
  },
  en: {
    west: 'West',
    north: 'North',
    central: 'Central',
    east: 'East',
    south: 'Southern',
  },
  ar: {
    west: 'الغرب',
    north: 'الشمال',
    central: 'الوسط',
    east: 'الشرق',
    south: 'الجنوب',
  },
  zh: {
    west: '西非',
    north: '北非',
    central: '中非',
    east: '东非',
    south: '南部非洲',
  },
  ru: {
    west: 'Запад',
    north: 'Север',
    central: 'Центр',
    east: 'Восток',
    south: 'Юг',
  },
};

const REGION_TO_SUBREGION_FR: Record<AfricaRegionId, string> = {
  west: 'Afrique de l’Ouest',
  north: 'Afrique du Nord',
  central: 'Afrique centrale',
  east: 'Afrique de l’Est',
  south: 'Afrique australe',
};

const REGION_FALLBACK_PHOTO: Record<AfricaRegionId, string> = {
  west: westDjenneImg,
  north: northOasisImg,
  central: centralAdamaouaImg,
  east: eastLalibelaImg,
  south: southZimbabweImg,
};

export const HeritageHubWorkspace: React.FC<HeritageHubWorkspaceProps> = ({
  uiLanguage,
  billingToken,
  corpusCount,
  favoritesCount,
  initialRegion = 'west',
  onOpenCorpus,
  onOpenFavorites,
  onShareAncestorMemory,
  onAskInChat,
  onOpenSubscriptions,
  onOpenOpenLetter,
  onOpenMuseum,
}) => {
  const [section, setSection] = useState<HeritageSection>('africa');
  const [selectedRegion, setSelectedRegion] = useState<AfricaRegionId>(initialRegion);
  const [expandedPlaceId, setExpandedPlaceId] = useState<HeritageSceneKey | null>('fuuta-tooro');
  const [africanCountries, setAfricanCountries] = useState<WorldCountryRecord[]>([]);
  const [selectedAfricaCountry, setSelectedAfricaCountry] = useState<WorldCountryRecord | null>(null);

  useEffect(() => {
    setSelectedRegion(initialRegion);
    setSection('africa');
  }, [initialRegion]);

  // Fetch all 195 world countries to display ALL 54 African countries distributed across the 5 regions
  useEffect(() => {
    let active = true;
    void fetch('/api/countries')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { countries?: WorldCountryRecord[] } | null) => {
        if (!active || !Array.isArray(data?.countries)) return;
        setAfricanCountries(data.countries.filter((c) => c.continent === 'Afrique'));
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      active = false;
    };
  }, []);

  const regionCountriesById = useMemo(() => {
    const grouped: Record<AfricaRegionId, WorldCountryRecord[]> = {
      west: [],
      north: [],
      central: [],
      east: [],
      south: [],
    };
    for (const country of africanCountries) {
      const sub = country.subregionFr.toLowerCase();
      if (sub.includes('ouest')) grouped.west.push(country);
      else if (sub.includes('nord')) grouped.north.push(country);
      else if (sub.includes('centrale')) grouped.central.push(country);
      else if (sub.includes('est')) grouped.east.push(country);
      else if (sub.includes('australe')) grouped.south.push(country);
    }
    return grouped;
  }, [africanCountries]);

  const activeRegionCountries = regionCountriesById[selectedRegion] || [];

  const regionLabels = REGION_LABELS[uiLanguage];
  const filteredPlaces = AFRICA_PLACES.filter((p) => p.region === selectedRegion);
  const featuredPlace = filteredPlaces[0];
  const secondaryPlaces = filteredPlaces.slice(1);
  const expandedPlace =
    filteredPlaces.find((p) => p.id === expandedPlaceId) || featuredPlace || null;

  const isFr = uiLanguage === 'fr';
  const isFf = uiLanguage === 'ff';

  const tabLabels = {
    africa: isFf
      ? 'Yiytude Afrik'
      : uiLanguage === 'en'
      ? 'Discover Africa'
      : uiLanguage === 'ar'
      ? 'استكشاف أفريقيا'
      : uiLanguage === 'zh'
      ? '探索非洲'
      : uiLanguage === 'ru'
      ? 'Открыть Африку'
      : 'Découvrir l’Afrique',
    roots: isFf
      ? 'Pinal & Daartol'
      : uiLanguage === 'en'
      ? 'Roots & Memory'
      : uiLanguage === 'ar'
      ? 'الجذور والذاكرة'
      : uiLanguage === 'zh'
      ? '根脉与记忆'
      : uiLanguage === 'ru'
      ? 'Корни и память'
      : 'Racines & Mémoire',
    tinndi: 'TINNDI',
  };

  return (
    <div className="w-full pb-10">
      {/* Museum-Grade Curatorial Header — Deep Emerald, Gold & Heritage Photography Accent */}
      <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#C5983D]/35">
        <img
          src={heritagePhotoImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#052017]/95 via-[#06261C]/88 to-[#06261C]/75"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-medium text-[#E5C675]">
                {isFf
                  ? 'Pinal · Fuuta Tooro & Afrik fof'
                  : 'Patrimoine · Fuuta Tooro & 5 régions d’Afrique'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] tracking-tight">
                {isFr
                  ? 'Mémoire vivante & diversité de l’Afrique'
                  : isFf
                  ? 'Siftorde wuurnde e pinal Afrik'
                  : 'Living Heritage & African Diversity'}
              </h1>
              <p className="text-xs sm:text-sm text-[#FAF5EA]/82 leading-relaxed">
                {isFr
                  ? 'Le Pulaar et le Fuuta Tooro au cœur, ouverts sur les cinq régions d’Afrique : pays, paysages, ancêtres, griots, arts, mosquées, noms de famille et TINNDI.'
                  : 'Pulaar and Fuuta Tooro at the heart, open to all five regions of Africa: countries, landscapes, ancestors, griots, arts, mosques, family names, and TINNDI.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenCorpus}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF5EA]/10 hover:bg-[#FAF5EA]/16 border border-[#E5C675]/30 text-xs font-semibold text-[#F2D586] transition-colors whitespace-nowrap"
              >
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Corpus{corpusCount > 0 ? ` (${corpusCount})` : ''}</span>
              </button>
              <button
                type="button"
                onClick={onOpenFavorites}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF5EA]/10 hover:bg-[#FAF5EA]/16 border border-[#E5C675]/30 text-xs font-semibold text-[#FAF5EA] transition-colors whitespace-nowrap"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#E5C675]" aria-hidden="true" />
                <span>Favoris{favoritesCount > 0 ? ` (${favoritesCount})` : ''}</span>
              </button>
            </div>
          </div>

          {/* 3 Clean Editorial Section Tabs */}
          <div
            role="tablist"
            aria-label="Sections du patrimoine"
            className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#041A13]/85 border border-[#E5C675]/25 max-w-2xl"
          >
            {(
              [
                { id: 'africa' as const, label: tabLabels.africa, icon: Globe },
                { id: 'roots' as const, label: tabLabels.roots, icon: Landmark },
                { id: 'tinndi' as const, label: tabLabels.tinndi, icon: Feather },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSection(tab.id)}
                  className={`flex items-center justify-center gap-2 px-2.5 sm:px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] shadow-sm'
                      : 'text-[#FAF5EA]/82 hover:text-[#FAF5EA] hover:bg-[#FAF5EA]/8'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <FounderHonourSection uiLanguage={uiLanguage} expanded />

      {/* FEATURED HERITAGE TREASURES — LETTRE OUVERTE EEH & HOMMAGE À PAPA MALICK DIENG */}
      {(onOpenOpenLetter || onOpenMuseum) && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 1. LETTRE OUVERTE EEH */}
            {onOpenOpenLetter && (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0A3125] to-[#0D3B2E] text-[#FAF5EA] border border-[#D4B059]/45 shadow-md p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#D4B059]/12 blur-2xl"
                />
                <div className="relative z-10 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide uppercase text-[#EED285]">
                    <Feather className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isFf
                        ? 'Pinal & Miijo · 100 % Alaa Njoɓdi'
                        : uiLanguage === 'en'
                        ? 'Heritage & Reflection · 100% Free'
                        : 'Patrimoine & Réflexion · 100 % Gratuit'}
                    </span>
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#FAF5EA] leading-snug">
                    {isFf
                      ? 'Ɓataake Udditiiɗo — Jaŋde Ɓernde e Neɗɗaagu (EEH) : Hol ko waawi wallude en wuurde e jam ?'
                      : uiLanguage === 'en'
                      ? 'Open Letter — Emotional & Human Education (EEH): What if we learned to live better together?'
                      : 'Lettre Ouverte — Éducation Émotionnelle et Humaine (EEH) : Et si nous apprenions à mieux vivre ensemble ?'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#FAF5EA]/82 leading-relaxed">
                    {isFf
                      ? 'Miijo ngo Aissata Konte renndini e yankinaare — ina janngee e daande gorko Charon, ina firtee e ɗemɗe winndere fof.'
                      : uiLanguage === 'en'
                      ? 'A personal reflection shared with humility by Aissata Konte — with full voice reading, live subtitles, and universal translation.'
                      : 'Une opinion partagée avec humilité par Aissata Konte — avec lecture vocale intégrale, sous-titres en direct et traduction universelle.'}
                  </p>
                </div>
                <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onOpenOpenLetter}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] hover:from-[#F4DC99] hover:to-[#D4A749] text-[#06261C] text-xs sm:text-sm font-bold shadow-sm transition-all whitespace-nowrap"
                  >
                    <Feather className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isFf
                        ? 'Janngude & Heɗaade'
                        : uiLanguage === 'en'
                        ? 'Read & Listen'
                        : 'Lire & Écouter'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. HOMMAGE À PAPA MALICK DIENG (Musée Virtuel, Biographie, Citations, Photos & Voix Charon) */}
            {onOpenMuseum && (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0C3427] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/55 shadow-md p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-[#EED285]/12 blur-2xl"
                />
                <div className="relative z-10 flex items-start gap-4">
                  <img
                    src={PAPA_MALICK_DIENG_IMAGES.officialPortrait}
                    alt={PAPA_MALICK_DIENG_PROFILE.fullName}
                    className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl object-cover object-top border border-[#EED285]/60 shadow-md shrink-0 bg-[#041B14]"
                  />
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase text-[#EED285]">
                      <Landmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {isFf
                          ? 'Teddungal & Musiyum · Kaolack & Tambacounda'
                          : uiLanguage === 'en'
                          ? 'Tribute & Museum · Pioneer Artist'
                          : 'Hommage & Musée · Artiste Pionnier'}
                      </span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#FAF5EA] leading-snug">
                      {isFf
                        ? `Teddungal ${PAPA_MALICK_DIENG_PROFILE.fullName}`
                        : uiLanguage === 'en'
                        ? `Tribute to ${PAPA_MALICK_DIENG_PROFILE.fullName}`
                        : `Hommage à ${PAPA_MALICK_DIENG_PROFILE.fullName}`}
                    </h2>
                    <p className="text-xs text-[#FAF5EA]/82 leading-relaxed line-clamp-3">
                      {isFf
                        ? 'Naalanke mawɗo, sehoowo leɗɗe e pentoowo jibinaaɗo to Kaolack, hoɗɗo to Tambacounda (Senegaal) — nguurndam, konnguɗi, nate goongaaje e janngugol daande.'
                        : 'Sculpteur, peintre et créateur pluridisciplinaire né à Kaolack et vivant à Tambacounda (Sénégal) — biographie, citations, œuvres authentiques et lecture vocale complète.'}
                    </p>
                  </div>
                </div>
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onOpenMuseum}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] hover:from-[#F4DC99] hover:to-[#D4A749] text-[#06261C] text-xs sm:text-sm font-bold shadow-sm transition-all whitespace-nowrap"
                  >
                    <span>
                      {isFf
                        ? 'Uddit Teddungal & Musiyum'
                        : uiLanguage === 'en'
                        ? 'Open Tribute & Museum'
                        : 'Ouvrir l’Hommage & Musée'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                  <SpeakButton
                    text={`Hommage à ${PAPA_MALICK_DIENG_PROFILE.fullName}, ${PAPA_MALICK_DIENG_PROFILE.titleFr}. ${PAPA_MALICK_DIENG_PROFILE.subtitleFr}, né le ${PAPA_MALICK_DIENG_PROFILE.birthDateFr} à ${PAPA_MALICK_DIENG_PROFILE.birthPlaceFr}, établi à ${PAPA_MALICK_DIENG_PROFILE.activeCityFr}.`}
                    uiLanguage={uiLanguage}
                    textLanguage="fr"
                    billingToken={billingToken}
                    compact
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-4">
            <AlassaneKonteCard
              uiLanguage={uiLanguage}
              billingToken={billingToken}
              sectionId="alassane-konte-heritage"
            />
          </div>
        </div>
      )}

      {/* SECTION A: DÉCOUVRIR L'AFRIQUE (All 5 Regions with Authentic Documentary Photography) */}
      {section === 'africa' && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          <HistoricalFulaniDescriptions uiLanguage={uiLanguage} />
          {/* 5 Region Interactive Filter Buttons with Exact Country Counts (All 54 African States) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['west', 'north', 'central', 'east', 'south'] as const).map(
              (regionId) => {
                const active = selectedRegion === regionId;
                const count = regionCountriesById[regionId]?.length || 0;
                return (
                  <button
                    key={regionId}
                    type="button"
                    onClick={() => {
                      setSelectedRegion(regionId);
                      setSelectedAfricaCountry(null);
                    }}
                    className={`px-4 py-2 min-h-[42px] rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#EED285] dark:text-[#0B1F17] shadow-xs'
                        : 'bg-[#EFE5D1] dark:bg-[#102A20] text-[#162822] dark:text-[#EFE8D8] hover:border-[#D4B059] border border-[#E2D3B5] dark:border-[#1F4435]'
                    }`}
                  >
                    {regionLabels[regionId]}
                    {count > 0 ? ` (${count} pays)` : ''}
                  </button>
                );
              }
            )}
          </div>

          {/* Interactive Selected African Country Detail Sheet (Official HD Flag + Real Photo + Multi-Photo Gallery) */}
          {selectedAfricaCountry && (
            <article className="rounded-2xl overflow-hidden bg-white dark:bg-[#102A20] border border-[#DFC996] dark:border-[#D4B059]/40 shadow-md space-y-5">
              <div className="relative min-h-[240px] sm:min-h-[290px] flex flex-col justify-between p-5 sm:p-7 text-[#FAF5EA] bg-[#0B1F17] overflow-hidden">
                <div className="absolute inset-0">
                  <CountryEmblematicPhoto
                    country={selectedAfricaCountry}
                    alt={`Photographie emblématique de ${selectedAfricaCountry.nameFr}`}
                    className="w-full h-full object-cover object-center"
                    eager
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#061A13]/95 via-[#0B1F17]/55 to-[#0B1F17]/28"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAfricaCountry(null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1F17]/82 hover:bg-[#102A20] border border-[#D4B059]/50 text-xs font-semibold text-[#FAF5EA] min-h-[40px]"
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>Retour à {REGION_TO_SUBREGION_FR[selectedRegion]}</span>
                  </button>
                  <span className="px-3 py-1.5 rounded-xl bg-[#0B1F17]/80 border border-[#D4B059]/40 text-[11px] font-semibold text-[#EED285]">
                    {selectedAfricaCountry.subregionFr}
                  </span>
                </div>

                <div className="relative z-10 flex items-end gap-4 pt-10">
                  <div className="relative w-24 h-16 rounded-xl border-2 border-[#EED285]/90 shadow-md shrink-0 overflow-hidden bg-[#0B1F17] flex items-center justify-center">
                    <span className="text-3xl select-none" aria-hidden="true">
                      {selectedAfricaCountry.flagEmoji}
                    </span>
                    <img
                      src={getOfficialFlagUrl(selectedAfricaCountry.cca2)}
                      alt={`Drapeau officiel de ${selectedAfricaCountry.nameFr}`}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] leading-tight">
                      {selectedAfricaCountry.nameFr}
                      {selectedAfricaCountry.namePulaar && (
                        <span className="font-normal text-base sm:text-xl text-[#EED285] ms-2">
                          · {selectedAfricaCountry.namePulaar}
                        </span>
                      )}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#E2ECE7]">
                      Capitale : {selectedAfricaCountry.capitalFr}
                      {selectedAfricaCountry.population
                        ? ` · ${new Intl.NumberFormat('fr-FR').format(selectedAfricaCountry.population)} habitants`
                        : ''}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 sm:px-7 pb-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF5EA] dark:bg-[#0B1F17] border border-[#E6DFD1] dark:border-[#1F4435] p-3.5">
                  <div className="text-xs text-[#2D3E37] dark:text-[#D5DFDA] space-y-1">
                    <div>
                      <strong className="text-[#8C5B2B] dark:text-[#EED285]">Langues :</strong>{' '}
                      {selectedAfricaCountry.languages.join(' · ') || 'Langues nationales'}
                    </div>
                    <div>
                      <strong className="text-[#8C5B2B] dark:text-[#EED285]">Devise :</strong>{' '}
                      {selectedAfricaCountry.currencies
                        .map((c) => `${c.name} (${c.code})`)
                        .join(', ') || 'Non renseignée'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SpeechReaderBar
                      id={`heritage-country-${selectedAfricaCountry.cca2}`}
                      text={`${selectedAfricaCountry.nameFr}, pays de ${selectedAfricaCountry.subregionFr}, dont la capitale est ${selectedAfricaCountry.capitalFr}. Langues parlées : ${selectedAfricaCountry.languages.join(', ')}.`}
                      language="fr"
                      uiLanguage={uiLanguage}
                      compact
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onAskInChat(
                          `Présente-moi en profondeur ${selectedAfricaCountry.nameFr} (${selectedAfricaCountry.subregionFr}) : histoire, culture, langues et patrimoine.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#0B1F17] text-xs font-bold min-h-[38px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>Discuter de ce pays</span>
                    </button>
                  </div>
                </div>

                <CountryPhotoGallery
                  country={selectedAfricaCountry}
                  uiLanguage={uiLanguage}
                  billingToken={billingToken}
                />
              </div>
            </article>
          )}

          {/* ALL SOVEREIGN COUNTRIES OF THE SELECTED AFRICAN REGION (NEVER ONLY 2 OR 3!) */}
          {activeRegionCountries.length > 0 && (
            <section className="space-y-3.5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#072B20] dark:text-[#F5EFE2]">
                    Tous les pays — {REGION_TO_SUBREGION_FR[selectedRegion]} ({activeRegionCountries.length})
                  </h2>
                  <p className="text-xs text-[#53635C] dark:text-[#A9C0B5]">
                    Drapeau officiel et photographie emblématique réelle pour chaque pays — cliquez pour ouvrir la galerie complète.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeRegionCountries.map((country) => (
                  <button
                    key={country.cca2}
                    type="button"
                    onClick={() => {
                      setSelectedAfricaCountry(country);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`rounded-2xl overflow-hidden bg-white dark:bg-[#102A20] border text-start flex flex-col justify-between transition-all group shadow-xs ${
                      selectedAfricaCountry?.cca2 === country.cca2
                        ? 'border-[#D4B059] ring-2 ring-[#D4B059]/35'
                        : 'border-[#E6DFD1] dark:border-[#1F4435] hover:border-[#D4B059]'
                    }`}
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-[#0B1F17]">
                      <CountryEmblematicPhoto
                        country={country}
                        alt={`Photographie emblématique de ${country.nameFr}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#061A13]/92 via-[#0B1F17]/32 to-[#0B1F17]/10"
                      />
                      <div className="absolute top-2.5 start-3 end-3 flex items-start justify-between gap-2">
                        <div className="relative w-[72px] h-[46px] rounded-lg overflow-hidden border-2 border-[#EED285]/90 shadow-md bg-[#0B1F17] flex items-center justify-center shrink-0">
                          <span className="text-xl select-none" aria-hidden="true">
                            {country.flagEmoji}
                          </span>
                          <img
                            src={getOfficialFlagUrl(country.cca2)}
                            alt={`Drapeau officiel de ${country.nameFr}`}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-[#0B1F17]/82 border border-[#D4B059]/45 text-[10px] font-semibold text-[#EED285]">
                          {country.cca2}
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 inset-x-3">
                        <h3 className="font-display text-lg font-bold text-[#FAF5EA] leading-snug group-hover:text-[#EED285] transition-colors">
                          {country.nameFr}
                          {country.namePulaar && (
                            <span className="font-normal text-xs text-[#EED285]/90 ms-1.5">
                              · {country.namePulaar}
                            </span>
                          )}
                        </h3>
                      </div>
                    </div>

                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1 text-xs text-[#44544D] dark:text-[#C5D8CE]">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
                          <span className="truncate">
                            <strong className="text-[#0D3B2E] dark:text-[#F5EFE2]">Capitale :</strong>{' '}
                            {country.capitalFr}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
                          <span className="tabular-nums truncate">
                            {country.population
                              ? `${new Intl.NumberFormat('fr-FR').format(country.population)} hab.`
                              : country.subregionFr}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#EFE5D1] dark:border-[#1F4435] text-[11px] font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                        <span>Galerie photos & fiche</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Featured Regional Photographic Hero Card — Grands sites du patrimoine */}
          {featuredPlace && (
            <article className="relative overflow-hidden rounded-2xl bg-[#0B1F17] text-[#FAF5EA] border border-[#D4B059]/35 min-h-[290px] sm:min-h-[340px] flex flex-col justify-end">
              <div className="absolute inset-0">
                {featuredPlace.img ? (
                  <img
                    src={featuredPlace.img}
                    alt={featuredPlace.caption}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${
                      featuredPlace.imgPos || 'object-center'
                    }`}
                  />
                ) : (
                  <WikimediaDocPhoto
                    query={
                      HERITAGE_SITE_WIKIMEDIA_QUERIES[featuredPlace.id]?.primary ||
                      featuredPlace.title
                    }
                    fallbackQuery={HERITAGE_SITE_WIKIMEDIA_QUERIES[featuredPlace.id]?.fallback}
                    fallbackSrc={REGION_FALLBACK_PHOTO[featuredPlace.region]}
                    alt={featuredPlace.caption}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#061A13]/96 via-[#0B1F17]/58 to-[#0B1F17]/15"
              />

              <div className="relative z-10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="text-xs font-medium text-[#E5C675]">
                    Grand site patrimonial · {regionLabels[featuredPlace.region]} · {featuredPlace.country}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] leading-tight">
                    {featuredPlace.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#FAF5EA]/90 leading-relaxed">
                    {featuredPlace.details}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#E5C675]/90">
                    {featuredPlace.languages} · <span className="text-[#FAF5EA]/75 italic">{featuredPlace.caption}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-end">
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedPlaceId(featuredPlace.id);
                      document.getElementById('heritage-deep-dossier')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#0B1F17]/85 hover:bg-[#102A20] border border-[#EED285]/60 text-[#EED285] text-xs font-semibold transition-all whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Galerie HD & 5 volets</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAskInChat(featuredPlace.chatPrompt)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#0B1F17] text-xs sm:text-sm font-semibold hover:brightness-105 transition-all whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Explorer dans Discuter</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Additional Documentary Heritage Site Cards in the Selected Region */}
          {secondaryPlaces.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {secondaryPlaces.map((place) => (
                <article
                  key={place.id}
                  className="group overflow-hidden rounded-2xl bg-white dark:bg-[#102A20] border border-[#E6DFD1] dark:border-[#1F4435] flex flex-col"
                >
                  <div className="relative aspect-[16/9] bg-[#0B1F17] overflow-hidden">
                    {place.img ? (
                      <img
                        src={place.img}
                        alt={place.caption}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${
                          place.imgPos || 'object-center'
                        } group-hover:scale-[1.03] transition-transform duration-300`}
                      />
                    ) : (
                      <WikimediaDocPhoto
                        query={HERITAGE_SITE_WIKIMEDIA_QUERIES[place.id]?.primary || place.title}
                        fallbackQuery={HERITAGE_SITE_WIKIMEDIA_QUERIES[place.id]?.fallback}
                        fallbackSrc={REGION_FALLBACK_PHOTO[place.region]}
                        alt={place.caption}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#061A13]/82 via-transparent to-transparent"
                    />
                    <div className="absolute bottom-2.5 inset-x-4 flex items-end justify-between gap-2">
                      <span className="text-xs font-medium text-[#E5C675]">
                        {place.country}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-xl font-semibold text-[#072B20] dark:text-[#F5EFE2]">
                        {place.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#3D4C46] dark:text-[#C5D8CE] leading-relaxed">
                        {place.details}
                      </p>
                      <p className="text-[11px] text-[#53635C] dark:text-[#A9C0B5] pt-1">
                        {place.languages}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE5D1] dark:border-[#1F4435]">
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedPlaceId(place.id);
                          document
                            .getElementById('heritage-deep-dossier')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#0B1F17] text-xs font-semibold"
                      >
                        <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Galerie HD & 5 volets</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onAskInChat(place.chatPrompt)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#072B20] dark:text-[#E5C675] hover:underline"
                      >
                        <span>Discuter</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Deep Multi-Photo HD Wikimedia Gallery & 5 Structured Encyclopedic Tabs for the Active Site */}
          {expandedPlace && (
            <div id="heritage-deep-dossier" className="scroll-mt-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {filteredPlaces.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setExpandedPlaceId(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        expandedPlace.id === p.id
                          ? 'bg-[#0D3B2E] text-[#EED285] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#0B1F17]'
                          : 'bg-white dark:bg-[#102A20] text-[#3D4C46] dark:text-[#C5D8CE] border-[#E2D3B5] dark:border-[#1F4435]'
                      }`}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
                {expandedPlaceId && (
                  <button
                    type="button"
                    onClick={() => setExpandedPlaceId(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#53635C] dark:text-[#A9C0B5] hover:text-[#0D3B2E] dark:hover:text-[#EED285]"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Réinitialiser</span>
                  </button>
                )}
              </div>

              <DeepEncyclopediaTabs
                data={buildHeritageDeepData(expandedPlace)}
                uiLanguage={uiLanguage}
                billingToken={billingToken}
                onOpenSubscriptions={onOpenSubscriptions}
                defaultTab="galerie"
              />
            </div>
          )}
        </div>
      )}

      {/* SECTION B: RACINES & MÉMOIRE */}
      {section === 'roots' && (
        <div className="space-y-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#072B20] dark:text-[#F5EFE2]">
                Les 10 chapitres du patrimoine
              </h2>
              <p className="text-xs sm:text-sm text-[#53635C] dark:text-[#9DB2A8]">
                Histoire africaine, Fuuta Tooro, ancêtres, griots, personnages historiques, arts, traditions, mosquées, noms de famille et TINNDI.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {HERITAGE_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    if (topic.action === 'tinndi') {
                      setSection('tinndi');
                    } else if (topic.action === 'chat' && topic.chatPrompt) {
                      onAskInChat(topic.chatPrompt);
                    } else {
                      const libraryEl = document.getElementById('pulaar-culture-library');
                      libraryEl?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="group text-start rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] p-4 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base sm:text-lg font-semibold text-[#072B20] dark:text-[#F5EFE2] group-hover:text-[#9A7426] dark:group-hover:text-[#E5C675] transition-colors">
                        {topic.title}
                      </h3>
                      <ArrowRight
                        className="w-4 h-4 text-[#9A7426] dark:text-[#E5C675] shrink-0 rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] leading-relaxed">
                      {topic.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div
            id="pulaar-culture-library"
            className="border-t border-[#E6DFD1] dark:border-[#1F352C] pt-2"
          >
            <CultureWorkspace uiLanguage={uiLanguage} billingToken={billingToken} />
          </div>
        </div>
      )}

      {/* SECTION C: TINNDI */}
      {section === 'tinndi' && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <TinndiWorkspace
            uiLanguage={uiLanguage}
            billingToken={billingToken}
            onShareAncestorMemory={onShareAncestorMemory}
          />
        </div>
      )}
    </div>
  );
};
