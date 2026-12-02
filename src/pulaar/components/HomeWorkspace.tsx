// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Send,
} from 'lucide-react';
import type {
  ActiveTab,
  Conversation,
  PulaarVariantId,
  UILanguage,
} from '../types/pulaar';
import type { AfricaRegionId } from './HeritageHubWorkspace';
import type { KnowledgeSectionId } from '../data/universalKnowledge';
import { CreatorSignatureCard } from './CreatorSignatureCard';
import { FounderHonourSection } from './FounderHonourSection';
import { SadelCinematic } from './SadelCinematic';
import { InstallGuide } from './InstallGuide';
import { AllVariantsCard } from './AllVariantsCard';
import { MicRecorderButton, SpeakButton } from './VoiceControls';
import { PulaarQuickLetters } from './PulaarQuickLetters';
import { useTheme } from '../context/ThemeContext';
import { useAccessControl } from '../context/AccessControlContext';

import heroSahelImg from '../assets/images/pulaar_hero_sahel_1795496129684.jpg';
import dialogueAfricanImg from '../assets/images/pulaar_dialogue_african_1795496911920.jpg';
import learningAfricanImg from '../assets/images/pulaar_learning_african_1795496912053.jpg';
import variantsAfricanImg from '../assets/images/pulaar_variants_african_1795496911508.jpg';
import westDjenneImg from '../assets/images/africa_west_djenne_sahel_1795500429244.jpg';
import heritageTinndiImg from '../assets/images/pulaar_heritage_tinndi_1795496129976.jpg';
import manuscriptImg from '../assets/images/pulaar_learning_manuscript_1795496130383.jpg';
import oasisImg from '../assets/images/africa_north_oasis_heritage_1795500431668.jpg';
import zimbabweImg from '../assets/images/africa_south_great_zimbabwe_1795500430076.jpg';
import { PAPA_MALICK_DIENG_IMAGES } from '../data/papaMalickDieng';

interface HomeWorkspaceProps {
  uiLanguage: UILanguage;
  activeVariantId: PulaarVariantId;
  conversations: Conversation[];
  activeConversationId: string;
  favoritesCount: number;
  corpusCount: number;
  billingToken?: string | null;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenAfricaRegion?: (region: AfricaRegionId) => void;
  onOpenEncyclopedia?: (
    section?: KnowledgeSectionId,
    articleId?: string | null,
    villageQuery?: string,
    liveQuery?: string
  ) => void;
  onOpenMuseum?: () => void;
  onOpenTrades?: () => void;
  onOpenToolSection?: (tool: 'calculator' | 'mental' | 'quiz') => void;
  onResumeConversation: (conversationId: string) => void;
  onNewConversation: () => void;
  onQuickPrompt?: (prompt: string) => void;
}

const KNOWN_COUNTRY_SEARCH_HINTS = new Set([
  'senegal', 'guinee', 'guinee-bissau', 'guinee bissau', 'mali', 'mauritanie', 'gambie',
  'niger', 'burkina', 'burkina faso', 'cameroun', 'nigeria', 'tchad', 'benin', 'togo',
  'cote d ivoire', 'ghana', 'sierra leone', 'liberia', 'cap-vert', 'maroc', 'algerie',
  'tunisie', 'egypte', 'ethiopie', 'kenya', 'tanzanie', 'ouganda', 'rwanda', 'congo',
  'rdc', 'gabon', 'angola', 'afrique du sud', 'madagascar', 'france', 'belgique', 'suisse',
  'espagne', 'portugal', 'italie', 'allemagne', 'royaume-uni', 'angleterre', 'russie',
  'etats-unis', 'canada', 'bresil', 'argentine', 'mexique', 'chine', 'japon', 'inde',
  'coree', 'turquie', 'arabie saoudite', 'emirats', 'australie', 'pays', 'drapeau',
]);

const GoldDiamondDivider: React.FC = () => (
  <div aria-hidden="true" className="flex items-center gap-3 justify-center">
    <span className="h-[1px] w-16 sm:w-20 bg-gradient-to-r from-transparent via-[#D4B059]/80 to-[#D4B059]" />
    <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 text-[#EED285] shrink-0" fill="none">
      <path d="M9 1.5 L16.5 9 L9 16.5 L1.5 9 Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M9 5 L13 9 L9 13 L5 9 Z" fill="currentColor" opacity="0.88" />
    </svg>
    <span className="h-[1px] w-16 sm:w-20 bg-gradient-to-l from-transparent via-[#D4B059]/80 to-[#D4B059]" />
  </div>
);

function getDynamicPulaarGreeting(): {
  pulaar: string;
  french: string;
  en: string;
} {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      pulaar: 'Jam waali',
      french: 'Bonjour · Paix sur votre matinée',
      en: 'Good morning · Peace upon your morning',
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      pulaar: 'Jam ñalli',
      french: 'Bonne journée · Paix sur votre journée',
      en: 'Good afternoon · Peace upon your day',
    };
  }
  return {
    pulaar: 'Jam hiiri',
    french: 'Bonsoir · Paix sur votre soirée',
    en: 'Good evening · Peace upon your evening',
  };
}

function isLikelyCountrySearch(rawQuery: string): boolean {
  const norm = rawQuery
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!norm || norm.length > 34) return false;
  if (KNOWN_COUNTRY_SEARCH_HINTS.has(norm)) return true;
  if (/^(pays|drapeau|capitale)\s+/i.test(norm)) return true;
  return false;
}

function isConversationalOrTranslationPrompt(rawQuery: string): boolean {
  const q = rawQuery.trim();
  return /^(bonjour|bonsoir|salut|hello|jam\s+(waali|ñalli|hiiri)|merci|jaaraama|traduis|traduire|comment\s+(dit-on|on\s+dit|dire|[eé]crire|saluer|conjuguer)|conjugue|aide-moi|corrige|peux-tu)/i.test(
    q
  );
}

export const HomeWorkspace: React.FC<HomeWorkspaceProps> = ({
  uiLanguage,
  activeVariantId,
  conversations,
  activeConversationId,
  billingToken,
  onNavigateTab,
  onOpenEncyclopedia,
  onOpenMuseum,
  onOpenTrades,
  onOpenToolSection,
  onResumeConversation,
  onNewConversation,
  onQuickPrompt,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const { openCreatorPinModal } = useAccessControl();

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isNarrow, setIsNarrow] = useState(true);
  const quickInputRef = React.useRef<HTMLInputElement>(null);
  const { fontScale, setFontScale, highContrast, setHighContrast } = useTheme();
  const scaleLabels = { normal: 'Normal', large: 'Grand', xlarge: 'Très grand' } as const;
  const nextScale = { normal: 'large', large: 'xlarge', xlarge: 'normal' } as const;
  const quickSuggestions = isFf
    ? ['Jowte', 'Tindi pulaaku', 'Taariindi & Ndonu', 'Saggitorde FR-Pulaar']
    : isEn
    ? ['Greetings', 'Fulani proverbs', 'History & Culture', 'FR-Pulaar dictionary']
    : ['Salutations', 'Proverbes peuls', 'Histoire & Culture', 'Dictionnaire FR-Pulaar'];
  const suggestionQueries: Record<string, string> = {
    Salutations: 'Salutations en Pulaar', Greetings: 'Greetings in Pulaar', Jowte: 'Jowte e Pulaar',
    'Dictionnaire FR-Pulaar': 'Dictionnaire français-pulaar', 'FR-Pulaar dictionary': 'French-Pulaar dictionary',
    'Saggitorde FR-Pulaar': 'Saggitorde Faransi-Pulaar',
  };
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const [quickInput, setQuickInput] = useState('');
  const [micError, setMicError] = useState('');
  const [variantsQuery, setVariantsQuery] = useState('');

  const markImageFailed = (key: string) =>
    setFailedImages((prev) => ({ ...prev, [key]: true }));

  const greeting = useMemo(() => getDynamicPulaarGreeting(), []);

  const recentConversation = useMemo(() => {
    const withMessages = conversations.filter((c) => c.messages.length > 0);
    if (withMessages.length === 0) return null;
    const activeWithMsgs = withMessages.find((c) => c.id === activeConversationId);
    return activeWithMsgs || withMessages[0];
  }, [conversations, activeConversationId]);

  const dispatchQuickQuery = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) {
      if (recentConversation) {
        onResumeConversation(recentConversation.id);
      } else {
        onNewConversation();
      }
      return;
    }
    setMicError('');
    setQuickInput('');

    // 1. Country queries open the 195-Countries Explorer directly onto that country
    if (isLikelyCountrySearch(cleaned) && onOpenEncyclopedia) {
      const stripped = cleaned
        .replace(/^(pays|drapeau|capitale)\s+(de\s+|du\s+|des\s+|d['’])?/i, '')
        .trim();
      onOpenEncyclopedia('pays', null, stripped || cleaned, '');
      return;
    }

    // 2. Pure conversational / translation / grammar prompts open Chat
    if (isConversationalOrTranslationPrompt(cleaned)) {
      if (onQuickPrompt) {
        onQuickPrompt(cleaned);
      } else {
        onNavigateTab('chat');
      }
      return;
    }

    // 3. ANY subject, city, monument, profession, emotion, history, plant, animal, or question opens the LIVE <2s Encyclopedia (with Pulaar + Charon voice)
    if (onOpenEncyclopedia) {
      onOpenEncyclopedia('pays', null, '', cleaned);
      return;
    }

    if (onQuickPrompt) {
      onQuickPrompt(cleaned);
    } else {
      onNavigateTab('chat');
    }
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatchQuickQuery(quickInput);
  };

  // Pure, clean horizontal photographic strip — ONLY HD photo + short 1-2 word title (zero paragraphs, zero heavy boxes)
  const showcaseTiles: Array<{
    key: string;
    title: string;
    img: string;
    imgPos?: string;
    onClick: () => void;
  }> = [
    {
      key: 'chat',
      title: isFf ? 'Yeewtidde' : isEn ? 'Chat' : 'Discuter',
      img: dialogueAfricanImg,
      imgPos: 'object-[50%_30%]',
      onClick: () => {
        if (recentConversation) {
          onResumeConversation(recentConversation.id);
        } else {
          onNewConversation();
        }
      },
    },
    {
      key: 'countries',
      title: isFf ? '195 Leyɗeele' : isEn ? '195 Countries' : '195 Pays',
      img: westDjenneImg,
      imgPos: 'object-center',
      onClick: () => {
        if (onOpenEncyclopedia) {
          onOpenEncyclopedia('pays', null, '');
        } else {
          onNavigateTab('encyclopedia');
        }
      },
    },
    {
      key: 'translate',
      title: isFf ? 'Firo' : isEn ? 'Translate' : 'Traduire',
      img: variantsAfricanImg,
      imgPos: 'object-top',
      onClick: () => onNavigateTab('translate'),
    },
    {
      key: 'heritage',
      title: isFf ? 'Ndonu' : isEn ? 'Heritage' : 'Patrimoine',
      img: heritageTinndiImg,
      imgPos: 'object-center',
      onClick: () => onNavigateTab('culture'),
    },
    {
      key: 'quiz',
      title: isFf ? 'Ƴeewndo ∞' : isEn ? 'Quiz ∞' : 'Quiz ∞',
      img: learningAfricanImg,
      imgPos: 'object-top',
      onClick: () =>
        onOpenToolSection ? onOpenToolSection('quiz') : onNavigateTab('tools'),
    },
    {
      key: 'mental_math',
      title: isFf ? 'Hiisa Hakkille' : isEn ? 'Mental Math' : 'Calcul Mental',
      img: oasisImg,
      imgPos: 'object-center',
      onClick: () =>
        onOpenToolSection ? onOpenToolSection('mental') : onNavigateTab('tools'),
    },
    {
      key: 'cash_register',
      title: isFf ? 'Keesu 195' : isEn ? 'Cash 195' : 'Caisse 195 Pays',
      img: zimbabweImg,
      imgPos: 'object-center',
      onClick: () =>
        onOpenToolSection ? onOpenToolSection('calculator') : onNavigateTab('tools'),
    },
    {
      key: 'trades',
      title: isFf ? 'Golle & Ñeeñal' : isEn ? 'Trades' : 'Métiers',
      img: heritageTinndiImg,
      imgPos: 'object-center',
      onClick: () => {
        if (onOpenTrades) {
          onOpenTrades();
        } else if (onOpenEncyclopedia) {
          onOpenEncyclopedia('metiers', null, '');
        } else {
          onNavigateTab('learn');
        }
      },
    },
    {
      key: 'hommage',
      title: isFf ? 'Teddungal' : isEn ? 'Tribute' : 'Hommage',
      img: PAPA_MALICK_DIENG_IMAGES.officialPortrait,
      imgPos: 'object-top',
      onClick: () => (onOpenMuseum ? onOpenMuseum() : onNavigateTab('museum')),
    },
    {
      key: 'open_letter',
      title: isFf ? 'Ɓataake EEH' : isEn ? 'EEH Letter' : 'Lettre EEH',
      img: manuscriptImg,
      imgPos: 'object-center',
      onClick: () => onNavigateTab('open_letter'),
    },
  ];

  const tile = (k: string) => showcaseTiles.find((t) => t.key === k)!;
  const openAlassane = () => {
    onNavigateTab('learn');
    window.setTimeout(() => {
      document.getElementById('alassane-konte-learn')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 250);
  };
  const exploreCards: Array<{
    key: string; title: string; desc: string; img: string; imgPos: string; onClick: () => void;
    links?: Array<{ label: string; onClick: () => void }>;
  }> = [
    {
      key: 'engine', title: isFf ? 'Yiylorde & Saggitorde' : isEn ? 'Search & Dictionary' : 'Moteur & Dictionnaire',
      desc: isFf ? 'Yiylo helmere e firo' : isEn ? 'Written search and definitions' : 'Recherche écrite et définitions',
      img: manuscriptImg, imgPos: 'object-center',
      onClick: () => { quickInputRef.current?.focus(); quickInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    },
    {
      key: 'countries2', title: isFf ? '195 Leyɗeele & Ɗemɗe' : isEn ? '195 Countries & Languages' : '195 Pays & Langues',
      desc: isFf ? 'Aduna kala e Pulaar' : isEn ? 'Explore the world in Pulaar' : 'Explorer le monde en Pulaar',
      img: westDjenneImg, imgPos: 'object-center', onClick: tile('countries').onClick,
    },
    {
      key: 'write', title: isFf ? 'Ekkitaade winndude' : isEn ? 'Learn to write' : 'Apprendre à écrire',
      desc: isFf ? 'Alkule, ɓ ɗ ƴ ŋ ñ e jaŋde' : isEn ? 'Alphabet, ɓ ɗ ƴ ŋ ñ and grammar' : 'Alphabet, ɓ ɗ ƴ ŋ ñ et grammaire',
      img: learningAfricanImg, imgPos: 'object-top', onClick: () => onNavigateTab('learn'),
    },
    {
      key: 'heritage2', title: isFf ? 'Ndonu & Teddungal' : isEn ? 'Heritage & Tributes' : 'Patrimoine & Hommages',
      desc: isFf ? 'Aada, taariindi e teddungal' : isEn ? 'Culture, history and tributes' : 'Culture, histoire et hommages',
      img: heritageTinndiImg, imgPos: 'object-center', onClick: () => onNavigateTab('culture'),
      links: [
        { label: 'Papa Malick Dieng', onClick: tile('hommage').onClick },
        { label: 'Alassane Konte', onClick: openAlassane },
        { label: isFf ? 'Ɓataake EEH' : isEn ? 'EEH Letter' : 'Lettre EEH', onClick: tile('open_letter').onClick },
      ],
    },
  ];

  return (
    <div className="w-full min-h-full flex flex-col bg-[#0B1F17]">
      {/* 1. ROYAL, UNOBSTRUCTED SUNSET RIVER HERO BANNER */}
      <section
        aria-label="Accueil Pulaagu"
        className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] min-h-[430px] sm:min-h-[500px] lg:min-h-[540px] flex flex-col justify-between"
      >
        {/* Preserved Sunset River Landscape Photo */}
        {!failedImages.hero ? (
          <img
            src={heroSahelImg}
            alt="Pulaagu — Paysage du fleuve au coucher du soleil"
            referrerPolicy="no-referrer"
            onError={() => markImageFailed('hero')}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#06261C] via-[#0D3B2E] to-[#1A4B3B]"
          />
        )}

        {/* Delicate atmospheric scrim preserving the golden river horizon */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#051E16]/72 via-[#06261C]/42 to-[#0B1F17]/95"
        />

        {/* Top of Banner: Discreet Soft-Gold Greeting + Fine Speaker Icon */}
        <div className="relative z-10 max-w-4xl mx-auto w-full px-5 sm:px-8 pt-6 sm:pt-8 flex items-center justify-center">
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-1.5 rounded-full bg-[#061D15]/45 backdrop-blur-sm border border-[#EED285]/25">
            <span className="font-display italic text-base sm:text-lg text-[#F4DA8E] tracking-wide whitespace-nowrap">
              {greeting.pulaar}
            </span>
            <span aria-hidden="true" className="text-[#D4B059]/45">·</span>
            <span className="text-[11px] sm:text-xs text-[#FAF5EA]/85 whitespace-nowrap">
              {isEn ? greeting.en.split('·')[0].trim() : greeting.french.split('·')[0].trim()}
            </span>
            <SpeakButton
              text={greeting.pulaar}
              uiLanguage={uiLanguage}
              variantId={activeVariantId}
              textLanguage="ff"
              billingToken={billingToken}
              alwaysFreeContext="greeting"
              compact
            />
          </div>
        </div>

        <div className="relative z-10 mt-2.5 flex justify-center gap-2 px-4" role="group" aria-label={isFf ? 'Ballal yiyde' : 'Accessibilité rapide'}>
          <button
            type="button"
            onClick={() => setFontScale(nextScale[fontScale])}
            aria-label={`Taille du texte : ${scaleLabels[fontScale]}`}
            className="min-h-11 px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold bg-[#071F17]/70 border border-[#E5B95C]/45 text-[#F7DF9E] backdrop-blur-sm"
          >
            <span className="font-display text-base leading-none">Aa</span>
            {scaleLabels[fontScale]}
          </button>
          <button
            type="button"
            onClick={() => setHighContrast(!highContrast)}
            aria-pressed={highContrast}
            className={`min-h-11 px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border backdrop-blur-sm ${
              highContrast
                ? 'bg-[#F7DF9E] text-[#071F17] border-[#F7DF9E]'
                : 'bg-[#071F17]/70 text-[#F7DF9E] border-[#E5B95C]/45'
            }`}
          >
            <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-current bg-linear-to-r from-current from-50% to-transparent to-50%" />
            {isFf ? 'Ceertugol' : 'Contraste'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('accessibility')}
            className="min-h-11 px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold bg-[#071F17]/70 border border-[#E5B95C]/45 text-[#F7DF9E] backdrop-blur-sm"
          >
            {isFf ? 'Ballal' : isEn ? 'Accessibility' : 'Accessibilité'}
          </button>
        </div>

        {/* Center of Banner: Majestic Centered PULAAR + Motto + Spacious Universal Search Bar */}
        <div className="relative z-10 max-w-3xl mx-auto w-full px-3 min-[400px]:px-5 sm:px-8 py-8 sm:py-12 flex flex-col items-center text-center space-y-5 sm:space-y-6">
          <div className="space-y-3.5">
            <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-[0.06em] text-transparent bg-clip-text bg-gradient-to-b from-[#FFF8E3] via-[#EED285] to-[#C89C42] leading-none drop-shadow-[0_4px_24px_rgba(4,20,14,0.65)]">
              Pulaagu
            </h1>

            <GoldDiamondDivider />

            <p className="font-display italic text-base sm:text-xl text-[#FAF5EA]/95 tracking-wide drop-shadow-[0_2px_10px_rgba(4,20,14,0.75)]">
              {isFf
                ? '« Ɗemngal gootal, annditgol gootal, ndonu gootal. »'
                : isEn
                ? '“One language, one identity, one heritage.”'
                : '« Une langue, une identité, un héritage. »'}
            </p>
          </div>

          {/* Spacious, Unclipped Universal Search Bar (Text + Real Voice Mic + Camera + Send) */}
          <form onSubmit={handleQuickSubmit} className="w-full max-w-2xl pt-2 space-y-2">
            <div className="flex items-center gap-1 sm:gap-2 p-1.5 sm:p-2 rounded-2xl bg-[#071E16]/88 backdrop-blur-md border border-[#EED285]/55 shadow-[0_20px_48px_-12px_rgba(2,14,10,0.85)] focus-within:border-[#F6E0A2] focus-within:ring-2 focus-within:ring-[#D4B059]/40 transition-all">
              <input
                ref={quickInputRef}
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder={
                  isNarrow
                    ? isFf
                      ? 'Yiylo helmere, leydi...'
                      : isEn
                      ? 'Search a word, country...'
                      : 'Rechercher un mot, un pays...'
                    : isFf
                    ? 'Yiylo helmere, naamnal, leydi e Pulaar walla Faransi...'
                    : isEn
                    ? 'Ask a question or search a word in Pulaar / French...'
                    : 'Posez une question ou cherchez un mot en Pulaar / Français...'
                }
                aria-label={
                  isFf
                    ? 'Yiylo leydi, golle, helmere walla ganndal'
                    : 'Rechercher un pays, un métier, un mot, un savoir'
                }
                className="pulaar-glyph flex-1 min-w-0 bg-transparent ps-2.5 pe-0.5 py-2.5 text-[13px] min-[400px]:text-sm sm:text-base text-[#FAF5EA] placeholder:text-[#FAF5EA]/75 focus:outline-none min-h-[48px]"
              />

              <div className="shrink-0">
                <MicRecorderButton
                  variantId={activeVariantId}
                  dictationLanguage="auto"
                  uiLanguage={uiLanguage}
                  billingToken={billingToken}
                  onTranscript={(spoken) => {
                    if (spoken.trim()) {
                      dispatchQuickQuery(spoken);
                    }
                  }}
                  onError={setMicError}
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('vision')}
                aria-label={isFf ? 'Uddit kameraa walla natal' : 'Caméra & Photo'}
                title={isFf ? 'Kameraa & Natal' : 'Caméra & Photo'}
                className="w-9 h-9 min-[400px]:w-10 min-[400px]:h-10 sm:w-12 sm:h-12 rounded-xl bg-[#0F392C]/90 hover:bg-[#164D3C] border border-[#D4B059]/35 text-[#EED285] flex items-center justify-center shrink-0 transition-colors"
              >
                <Camera className="w-[18px] h-[18px]" />
              </button>

              <button
                type="submit"
                aria-label={isFf ? 'Neldu' : 'Envoyer'}
                className="w-9 h-9 min-[400px]:w-10 min-[400px]:h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#F3DC96] via-[#D4B059] to-[#B98E34] text-[#06261C] flex items-center justify-center shrink-0 hover:brightness-105 transition-all shadow-sm"
              >
                <Send className="w-[18px] h-[18px]" />
              </button>
            </div>
            <PulaarQuickLetters targetRef={quickInputRef} tone="dark" />
            <button
              type="button"
              disabled={!quickInput.trim()}
              onClick={() => setVariantsQuery(quickInput.trim())}
              className="min-h-10 px-4 rounded-full text-sm font-semibold bg-gradient-to-br from-[#F3DC96] via-[#D4B059] to-[#B98E34] text-[#06261C] disabled:opacity-50"
            >
              {isFf ? 'Winndu e kala ɗemɗe pulaar' : isEn ? 'Write in every Pulaar variant' : 'Écrire dans toutes les variantes'}
            </button>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1" aria-label={isFf ? 'Yiylo yaawngo' : 'Recherches rapides'}>
              {quickSuggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => dispatchQuickQuery(suggestionQueries[q] ?? q)}
                  className="pulaar-glyph min-h-9 px-3 rounded-full text-xs bg-[#071F17]/70 border border-[#E5B95C]/35 text-[#F7DF9E] hover:bg-[#0B2E22] hover:border-[#E5B95C]/70 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
            {micError && (
              <p className="text-xs text-[#FEE2E2] bg-red-950/75 border border-red-400/40 rounded-xl px-3.5 py-2 text-start">
                {micError}
              </p>
            )}
          </form>
        </div>

        {variantsQuery && (
          <div className="relative z-10 max-w-2xl mx-auto w-full px-3 sm:px-8 pb-4">
            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#0B1F17] text-foreground p-1">
              <AllVariantsCard text={variantsQuery} />
            </div>
          </div>
        )}
        {/* Breathing room at bottom of hero */}
        <div className="h-4 sm:h-6" aria-hidden="true" />
      </section>

      {/* 2. MINIMALIST HORIZONTAL PHOTOGRAPHIC TILES + UNOBSTRUCTED SIGNATURE */}
      <SadelCinematic uiLanguage={uiLanguage} />
      <InstallGuide />
      <div className="flex-1 bg-[#FAF5EA] dark:bg-[#0B1F17] border-t border-[#D4B059]/25 pt-7 pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Clean Horizontal Strip of HD Photographic Tiles (Title Only — Zero Paragraphs) */}
          <section aria-label={isFf ? 'Daɗɗi Pulaagu' : 'Explorer Pulaagu'} className="space-y-4">
            <div className="grid grid-cols-2 items-start gap-3 sm:gap-4">
              {exploreCards.map((card) => (
                <div
                  key={card.key}
                  className="relative rounded-2xl overflow-hidden bg-[#102A20] border border-[#D4B059]/60 shadow-sm flex flex-col"
                >
                  <button
                    type="button"
                    onClick={card.onClick}
                    className="group relative block w-full aspect-[4/3] text-start focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#D4B059]"
                  >
                    {!failedImages[card.key] ? (
                      <img
                        src={card.img}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(card.key)}
                        className={`absolute inset-0 w-full h-full object-cover ${card.imgPos} group-hover:scale-105 transition-transform duration-500`}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#0B1F17] to-[#144A39]" />
                    )}
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#051811]/95 via-[#061E15]/45 to-transparent" />
                    <span className="absolute bottom-2 inset-x-2.5 space-y-0.5">
                      <span className="block font-display text-[15px] sm:text-lg font-bold leading-tight text-[#F4DA8E]">{card.title}</span>
                      <span className="pulaar-glyph block text-[11px] sm:text-xs leading-snug text-[#FAF5EA]/85">{card.desc}</span>
                    </span>
                  </button>
                  {card.links && (
                    <div className="flex flex-col divide-y divide-[#D4B059]/20 border-t border-[#D4B059]/35">
                      {card.links.map((l) => (
                        <button
                          key={l.label}
                          type="button"
                          onClick={l.onClick}
                          className="min-h-10 px-2.5 text-start text-[11.5px] sm:text-xs font-semibold text-[#F7DF9E] hover:bg-[#0B2E22]"
                        >
                          {l.label} →
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2" aria-label={isFf ? 'Kuutorɗe goɗɗe' : 'Autres outils'}>
              {showcaseTiles
                .filter((t) => ['chat', 'translate', 'quiz', 'mental_math', 'cash_register', 'trades'].includes(t.key))
                .map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={t.onClick}
                    className="min-h-9 px-3 rounded-full text-xs font-semibold border border-[#D4B059]/50 text-[#7A5A1C] dark:text-[#F7DF9E] bg-[#FFFDF6] dark:bg-[#0F2A20] hover:border-[#D4B059]"
                  >
                    {t.title}
                  </button>
                ))}
            </div>
          </section>

          {/* Unobstructed Official Creator Signature (5 rapid taps = Hidden Creator PIN) */}
          <FounderHonourSection uiLanguage={uiLanguage} />
          <footer className="pt-1">
            <CreatorSignatureCard
              variant="footer"
              onSecretOwnerTap={openCreatorPinModal}
            />
          </footer>
        </div>
      </div>
    </div>
  );
};
