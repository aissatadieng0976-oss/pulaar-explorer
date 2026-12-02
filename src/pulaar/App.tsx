// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { UserRound } from 'lucide-react';
import { useAccount } from './context/AccountContext';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  ArrowLeft,
  BookOpen,
  ChevronRight,
  EarOff,
  EyeOff,
  Menu,
  Moon,
  Settings,
  Shield,
  Sun,
} from 'lucide-react';
import { TAB_VIEW_VARIANTS } from './lib/motion';
import { useTheme } from './context/ThemeContext';
import { useUniversalLanguage } from './context/UniversalLanguageContext';
import { useFavorites } from './context/FavoritesContext';
import { useVoiceProfile } from './context/VoiceProfileContext';
import { AccessControlProvider, useAccessControl } from './context/AccessControlContext';
import {
  CreatorPinModal,
  useSecretFiveTap,
} from './components/AccessGateUI';
import { Sidebar } from './components/Sidebar';
import { HomeWorkspace } from './components/HomeWorkspace';
import { MobileBottomNav } from './components/MobileBottomNav';
import { LanguageSelector } from './components/LanguageSelector';
import { ChatWorkspace } from './components/ChatWorkspace';
import { TranslateHubWorkspace } from './components/TranslateHubWorkspace';
import { ConverterWorkspace } from './components/ConverterWorkspace';
import { ImageRecognitionWorkspace } from './components/ImageRecognitionWorkspace';
import { EducationWorkspace, type LearnSection } from './components/EducationWorkspace';
import { HeritageHubWorkspace, type AfricaRegionId } from './components/HeritageHubWorkspace';
import { OpenLetterEEHWorkspace } from './components/OpenLetterEEHWorkspace';
import { CorpusWorkspace } from './components/CorpusWorkspace';
import { FavoritesWorkspace } from './components/FavoritesWorkspace';
import { AccessibilityHubWorkspace } from './components/AccessibilityHubWorkspace';
import { SubscriptionsWorkspace } from './components/SubscriptionsWorkspace';
import { UniversalEncyclopediaWorkspace } from './components/UniversalEncyclopediaWorkspace';
import { PapaMalickDiengMuseum } from './components/PapaMalickDiengMuseum';
import { useFreeTrial, FreeTrialBadge, FreeTrialLock, isTabLocked } from './components/FreeTrialGate';
import { useScreenTime, ScreenTimeLock } from './context/ScreenTimeContext';
import { isScreenTimeLockedTab } from './lib/screenTime';
import { sessionHeader, announceAccessChange } from './lib/sessionHeader';
import { CommercialToolsWorkspace } from './components/CommercialToolsWorkspace';
import { ContributionModal } from './components/ContributionModal';
import { UserSettingsModal } from './components/UserSettingsModal';
import { OwnerAdminModal } from './components/OwnerAdminModal';
import { PulaarLogo } from './components/Logo';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GlobalAccessibilityLiveLayer } from './components/InclusiveAccessibilityOverlay';
import {
  HandsFreeHeaderToggle,
  HandsFreeStatusStrip,
} from './components/HandsFreeControlBar';
import { ALASSANE_KONTE_PROFILE } from './components/AlassaneKonteCard';
import learningAfricanImg from './assets/images/pulaar_learning_african_1795496912053.jpg';
import { PAPA_MALICK_DIENG_SLUG } from './data/papaMalickDieng';
import type { KnowledgeSectionId } from './data/universalKnowledge';
import { usePushNotifications } from './hooks/usePushNotifications';
import { useHandsFreeVoiceControl } from './hooks/useHandsFreeVoiceControl';
import { stopGlobalCharonAudio } from './lib/charonTtsClient';
import type { HandsFreeIntent } from './lib/handsFreeCommandParser';
import {
  getBrowserTimezone,
  useAiQuota,
} from './hooks/useAiQuota';
import {
  getOwnerAdminHeaders,
  setOwnerAdminTokenMemory,
} from './lib/ownerAdminSession';
import { UI_STRINGS } from './data/i18n';
import {
  CORE_NAV_LABELS,
  isRtlLanguage,
  isValidResponseLanguage,
  isValidUILanguage,
} from './data/languages';
import {
  loadConversationsSafely,
  saveConversationsSafely,
} from './lib/conversationStorage';
import type {
  ActiveTab,
  AiQuotaStatus,
  ChatMessage,
  Conversation,
  CorpusEntry,
  MessageFeedback,
  NativeVoiceMeta,
  PulaarVariantId,
  ResponseLanguage,
  UILanguage,
  VerifiedSubscriptionView,
} from './types/pulaar';

const STORAGE_KEY_LANG = 'pulaar_gpt_ui_lang_v1';
const STORAGE_KEY_RESP_LANG = 'pulaar_gpt_resp_lang_v1';

function createEmptyConversation(variantId: PulaarVariantId = 'fuuta_tooro'): Conversation {
  const now = new Date().toISOString();
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'Nouvelle discussion',
    variantId,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

const HeaderLogoWithSecretTap: React.FC<{
  appTitle: string;
  alwaysVisible: boolean;
  onGoHome: () => void;
}> = ({ appTitle, alwaysVisible, onGoHome }) => {
  const { openCreatorPinModal } = useAccessControl();
  const handleSecretTap = useSecretFiveTap(openCreatorPinModal);

  return (
    <button
      type="button"
      onClick={() => {
        handleSecretTap();
        onGoHome();
      }}
      className={`flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
        alwaysVisible ? '' : 'lg:hidden'
      }`}
    >
      <PulaarLogo size={26} />
      <span className="font-display font-semibold text-sm tracking-wide text-[#0D3B2E] dark:text-[#F3EFE6] whitespace-nowrap">
        {appTitle}
      </span>
    </button>
  );
};

const WorkspaceFreeLockGate: React.FC<{
  activeTab: ActiveTab;
  featureLabel: string;
  children: React.ReactNode;
}> = ({ children }) => <>{children}</>;

const AccessibilityQuickMenuButton: React.FC<{
  uiLanguage: UILanguage;
  ariaLabel: string;
  onOpenFullHub: () => void;
}> = ({ uiLanguage, ariaLabel, onOpenFullHub }) => {
  const {
    blindVoiceMode,
    toggleBlindVoiceMode,
    deafVisualSignMode,
    toggleDeafVisualSignMode,
    triggerHaptic,
  } = useTheme();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isFf = uiLanguage === 'ff';
  const anyActive = blindVoiceMode || deafVisualSignMode;

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        title={
          isFf
            ? 'Wallude ɓe njiyataa e ɓe nanataa (Alaa njoɓdi)'
            : 'Accessibilité & Handicap (Aveugle, Malvoyant, Sourd — Gratuit)'
        }
        className={`relative inline-flex items-center justify-center p-2 rounded-xl text-xs font-semibold border transition-colors min-h-[44px] min-w-[44px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B059] ${
          anyActive
            ? 'bg-[#D4B059] text-[#06261C] border-[#EED285]'
            : 'bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#EED285] dark:border-[#244237]'
        }`}
      >
        <Accessibility className="w-5 h-5 shrink-0" />
        {anyActive && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -end-1 w-2.5 h-2.5 rounded-full bg-[#10B981] ring-2 ring-[#0B1F17]"
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 top-full mt-2 w-[min(90vw,310px)] rounded-2xl bg-white dark:bg-[#0D211A] border border-[#DFC996]/60 dark:border-[#D4B059]/35 shadow-2xl p-3 z-50 space-y-2.5"
        >
          <div className="px-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A7426] dark:text-[#D4B059]">
              {isFf ? 'Ballal & Weeyo (Alaa njoɓdi)' : 'Accessibilité (Gratuit à vie)'}
            </span>
          </div>

          {/* Toggle 1: Aveugle & Malvoyant */}
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={blindVoiceMode}
            onClick={() => {
              triggerHaptic(18);
              toggleBlindVoiceMode();
            }}
            className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-start transition-all min-h-[52px] ${
              blindVoiceMode
                ? 'bg-[#D4B059]/18 border-[#D4B059] text-[#0D3B2E] dark:text-[#FAF5EA]'
                : 'bg-[#FAF7F0] dark:bg-[#132C23] border-[#E7E1D4] dark:border-[#224136] text-[#182420] dark:text-[#EDF4F0] hover:border-[#D4B059]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  blindVoiceMode
                    ? 'bg-[#D4B059] text-[#06261C]'
                    : 'bg-[#0D3B2E]/10 dark:bg-[#1E4436] text-[#0D3B2E] dark:text-[#EED285]'
                }`}
              >
                <EyeOff className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-snug">
                  {isFf ? 'Wallude ɓe njiyataa' : 'Aveugle & Malvoyant'}
                </div>
                <div className="text-[11px] text-[#56655F] dark:text-[#9BB3A8] truncate">
                  {isFf ? 'Jaŋde daande jaajol' : 'Audio automatique (Charon)'}
                </div>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                blindVoiceMode
                  ? 'bg-[#059669] text-white'
                  : 'bg-[#E2EBE6] dark:bg-[#1D392F] text-[#475569] dark:text-[#9BB3A8]'
              }`}
            >
              {blindVoiceMode ? (isFf ? 'HUƁƁI' : 'ON') : isFf ? 'ÑIFI' : 'OFF'}
            </span>
          </button>

          {/* Toggle 2: Sourd & Malentendant */}
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={deafVisualSignMode}
            onClick={() => {
              triggerHaptic(18);
              toggleDeafVisualSignMode();
            }}
            className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-start transition-all min-h-[52px] ${
              deafVisualSignMode
                ? 'bg-[#D4B059]/18 border-[#D4B059] text-[#0D3B2E] dark:text-[#FAF5EA]'
                : 'bg-[#FAF7F0] dark:bg-[#132C23] border-[#E7E1D4] dark:border-[#224136] text-[#182420] dark:text-[#EDF4F0] hover:border-[#D4B059]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  deafVisualSignMode
                    ? 'bg-[#D4B059] text-[#06261C]'
                    : 'bg-[#0D3B2E]/10 dark:bg-[#1E4436] text-[#0D3B2E] dark:text-[#EED285]'
                }`}
              >
                <EarOff className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-snug">
                  {isFf ? 'Wallude ɓe nanataa' : 'Sourd & Malentendant'}
                </div>
                <div className="text-[11px] text-[#56655F] dark:text-[#9BB3A8] truncate">
                  {isFf ? 'Maale junngo e binndi' : 'Langue des signes & sous-titres'}
                </div>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                deafVisualSignMode
                  ? 'bg-[#059669] text-white'
                  : 'bg-[#E2EBE6] dark:bg-[#1D392F] text-[#475569] dark:text-[#9BB3A8]'
              }`}
            >
              {deafVisualSignMode ? (isFf ? 'HUƁƁI' : 'ON') : isFf ? 'ÑIFI' : 'OFF'}
            </span>
          </button>

          {/* Link to Full Accessibility & Handicap Hub */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenFullHub();
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#0D3B2E] hover:bg-[#14503E] dark:bg-[#163A2C] dark:hover:bg-[#1D4C3A] text-[#FAF5EA] text-xs font-semibold transition-colors min-h-[40px]"
          >
            <span>
              {isFf ? 'Uddit nokku ballal kuuɓtidinɗo' : 'Ouvrir l’espace Handicap complet'}
            </span>
            <ChevronRight className="w-4 h-4 text-[#EED285] shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [uiLanguage, setUiLanguage] = useState<UILanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      return isValidUILanguage(saved) ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });

  const [responseLanguage, setResponseLanguage] = useState<ResponseLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RESP_LANG);
      return isValidResponseLanguage(saved) ? saved : 'ff';
    } catch {
      return 'ff';
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const trialRemaining = useFreeTrial();
  const account = useAccount();
  const screenTime = useScreenTime();
  const accountIsSubscribed = Boolean(account.access?.active);
  const [selectedAfricaRegion, setSelectedAfricaRegion] =
    useState<AfricaRegionId>('west');
  const [encyclopediaTarget, setEncyclopediaTarget] = useState<{
    section: KnowledgeSectionId;
    articleId: string | null;
    villageQuery?: string;
    liveQuery?: string;
  }>({ section: 'pays', articleId: null, villageQuery: '', liveQuery: '' });
  const [activeToolSection, setActiveToolSection] = useState<
    'calculator' | 'converter' | 'mental' | 'quiz'
  >('calculator');
  const [learnTargetSection, setLearnTargetSection] = useState<{
    section: LearnSection;
    nonce: number;
  } | null>(null);
  const handleOpenToolSection = useCallback(
    (tool: 'calculator' | 'converter' | 'mental' | 'quiz') => {
      setActiveToolSection(tool);
      setActiveTab('tools');
    },
    []
  );
  const handleOpenTrades = useCallback(() => {
    setLearnTargetSection({ section: 'metiers', nonce: Date.now() });
    setActiveTab('learn');
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [voiceFaqFromSettings, setVoiceFaqFromSettings] = useState(false);

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversationsSafely(createEmptyConversation)
  );

  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => conversations[0]?.id || ''
  );

  const [sending, setSending] = useState(false);
  const isSendingRef = useRef(false);
  const streamAbortRef = useRef<AbortController | null>(null);
  const userAbortedStreamRef = useRef(false);
  const [chatError, setChatError] = useState('');

  const [corpusEntries, setCorpusEntries] = useState<CorpusEntry[]>([]);
  const [nativeVoices, setNativeVoices] = useState<NativeVoiceMeta[]>([]);
  const [corpusLoading, setCorpusLoading] = useState(true);

  // Server-verified international billing session (strictly in React memory, never persisted in localStorage)
  const [billingToken, setBillingToken] = useState<string | null>(null);
  const [verifiedSubscription, setVerifiedSubscription] =
    useState<VerifiedSubscriptionView | null>(null);
  const [checkoutFeedback, setCheckoutFeedback] = useState('');
  const [verifyingCheckout, setVerifyingCheckout] = useState(false);

  // Strictly private Owner/Administrator session (React memory only, NEVER persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminOwnerEmail, setAdminOwnerEmail] = useState<string | null>(null);
  const [ownerAdminOpen, setOwnerAdminOpen] = useState(false);

  const [modalState, setModalState] = useState<{
    open: boolean;
    sourceText: string;
    pulaarText: string;
  }>({
    open: false,
    sourceText: '',
    pulaarText: '',
  });

  const t = UI_STRINGS[uiLanguage];
  const push = usePushNotifications(uiLanguage);
  const { isDark, toggleTheme, calmReading, setCalmReading } = useTheme();
  const { activeLang: universalLanguage } = useUniversalLanguage();
  const { favorites, toggleFavorite } = useFavorites();
  const { speechRate, setSpeechRate, speechVolume, setSpeechVolume } = useVoiceProfile();
  const tabHistoryRef = useRef<ActiveTab[]>([]);
  const prevActiveTabRef = useRef<ActiveTab>('home');
  const skippingHistoryPushRef = useRef(false);

  useEffect(() => {
    if (prevActiveTabRef.current !== activeTab) {
      if (!skippingHistoryPushRef.current) {
        tabHistoryRef.current.push(prevActiveTabRef.current);
        if (tabHistoryRef.current.length > 25) {
          tabHistoryRef.current.shift();
        }
      }
      skippingHistoryPushRef.current = false;
      prevActiveTabRef.current = activeTab;
    }
  }, [activeTab]);
  const aiQuotaHook = useAiQuota({
    activeTab,
    aiRequestInFlight: sending,
    settingsOpen,
    billingToken,
    adminToken,
    isPremiumHint: Boolean(verifiedSubscription?.entitlements?.active) || Boolean(adminToken),
  });
  const aiQuota = aiQuotaHook.quota;

  // Private owner access triggers: URL (?admin=1 or #owner-admin) & Ctrl+Shift+A shortcut
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1' || window.location.hash === '#owner-admin') {
      setOwnerAdminOpen(true);
      params.delete('admin');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
      window.history.replaceState({}, '', nextUrl);
    }

    const handleKeyShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setOwnerAdminOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyShortcut);
    return () => window.removeEventListener('keydown', handleKeyShortcut);
  }, []);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const activeVariantId: PulaarVariantId = activeConversation?.variantId || 'fuuta_tooro';

  useEffect(() => {
    if (sending) return;
    const result = saveConversationsSafely(conversations, activeConversation?.id);
    if (result.didPrune && result.conversations !== conversations) {
      setConversations(result.conversations);
    }
  }, [activeConversation?.id, conversations, sending]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = uiLanguage;
      document.documentElement.dir = isRtlLanguage(uiLanguage) ? 'rtl' : 'ltr';
    }
    try {
      localStorage.setItem(STORAGE_KEY_LANG, uiLanguage);
    } catch {
      // Ignore storage errors
    }
  }, [uiLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RESP_LANG, responseLanguage);
    } catch {
      // Ignore storage errors
    }
  }, [responseLanguage]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !settingsOpen && !modalState.open && !mobileMenuOpen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isFullscreen, mobileMenuOpen, modalState.open, settingsOpen]);

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        setMobileMenuOpen(false);
      }
      return next;
    });
  };

  const loadCorpusAndVoices = useCallback(async () => {
    try {
      const [corpusResp, voicesResp] = await Promise.all([
        fetch('/api/corpus'),
        fetch('/api/voices'),
      ]);
      const corpusData = await corpusResp.json();
      const voicesData = await voicesResp.json();
      if (corpusResp.ok && Array.isArray(corpusData.entries)) {
        setCorpusEntries(corpusData.entries);
      }
      if (voicesResp.ok && Array.isArray(voicesData.voices)) {
        setNativeVoices(voicesData.voices);
      }
    } catch {
      // Keep current state if offline
    } finally {
      setCorpusLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCorpusAndVoices();
  }, [loadCorpusAndVoices]);

  // Handle notification deep links (?tab=corpus / ?tab=chat) and returning international billing sessions
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const billingState = params.get('billing');
    const providerParam = params.get('provider');
    const referenceId =
      params.get('ref') ||
      params.get('depositId') ||
      params.get('subscription_id') ||
      params.get('token');

    const artistParam = params.get('artiste');
    if (artistParam === PAPA_MALICK_DIENG_SLUG && !billingState) {
      setActiveTab('museum');
      return;
    }

    const validTabs: ActiveTab[] = [
      'home',
      'chat',
      'translate',
      'converter',
      'vision',
      'learn',
      'culture',
      'corpus',
      'favorites',
      'accessibility',
      'subscriptions',
      'encyclopedia',
      'museum',
      'tools',
      'open_letter',
    ];
    if (tabParam && validTabs.includes(tabParam as ActiveTab) && !billingState) {
      setActiveTab(tabParam as ActiveTab);
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (!billingState) return;

    setActiveTab('subscriptions');
    window.history.replaceState({}, document.title, window.location.pathname);

    if (billingState === 'canceled') {
      setCheckoutFeedback(UI_STRINGS[uiLanguage].subStripeCheckoutCanceled);
      return;
    }

    const verifiableProviders = ['paypal', 'pawapay', 'cinetpay', 'mru_gateway'];
    if (
      billingState === 'return' &&
      providerParam &&
      verifiableProviders.includes(providerParam) &&
      referenceId
    ) {
      setVerifyingCheckout(true);
      fetch('/api/billing/verify-return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: providerParam, referenceId }),
      })
        .then(async (resp) => {
          const data = await resp.json();
          if (!resp.ok) {
            throw new Error(data.error || 'Vérification du paiement impossible.');
          }
          if (typeof data.billingToken === 'string') {
            setBillingToken(data.billingToken);
          }
          if (data.subscription) {
            setVerifiedSubscription(data.subscription);
          }
        })
        .catch((err) => {
          setCheckoutFeedback(
            err instanceof Error ? err.message : 'Vérification du paiement impossible.'
          );
        })
        .finally(() => {
          setVerifyingCheckout(false);
        });
    } else if (billingState === 'return') {
      setCheckoutFeedback(
        'Retour du prestataire enregistré. Votre abonnement est activé dès confirmation serveur.'
      );
    }
  }, [uiLanguage]);

  const handleNewConversation = () => {
    const fresh = createEmptyConversation(activeVariantId);
    setConversations((prev) => [fresh, ...prev]);
    setActiveConversationId(fresh.id);
    setChatError('');
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyConversation(activeVariantId);
        setActiveConversationId(fresh.id);
        return [fresh];
      }
      if (id === activeConversationId) {
        setActiveConversationId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleChangeVariant = (nextVariant: PulaarVariantId) => {
    if (!activeConversation) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, variantId: nextVariant, updatedAt: new Date().toISOString() }
          : c
      )
    );
  };

  const handleRateMessage = useCallback(
    (messageId: string, rating: MessageFeedback) => {
      if (!activeConversation) return;
      const convId = activeConversation.id;
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id !== messageId || m.role !== 'assistant') return m;
              const nextFeedback: MessageFeedback | undefined =
                m.feedback === rating ? undefined : rating;
              return { ...m, feedback: nextFeedback };
            }),
          };
        })
      );
    },
    [activeConversation]
  );

  const handleSendMessage = useCallback(
    async (
      text: string,
      options?: {
        onToken?: (delta: string, fullText: string) => void;
      }
    ): Promise<ChatMessage | null> => {
      if (!activeConversation || isSendingRef.current) return null;
      isSendingRef.current = true;
      const convId = activeConversation.id;
      const currentVariant = activeConversation.variantId;
      const nowIso = new Date().toISOString();
      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: text,
        variantId: currentVariant,
        createdAt: nowIso,
      };
      const assistantId = `msg-a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const streamingPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        variantId: currentVariant,
        responseLanguage,
        createdAt: nowIso,
        streaming: true,
      };

      const historySnapshot = activeConversation.messages
        .filter((m) => !m.error && !m.streaming && m.content.trim().length > 0)
        .slice(-24)
        .map((m) => ({ role: m.role, content: m.content }));

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const isFirst = c.messages.length === 0;
          return {
            ...c,
            title: isFirst ? text.slice(0, 42) + (text.length > 42 ? '…' : '') : c.title,
            messages: [...c.messages, userMsg, streamingPlaceholder],
            updatedAt: nowIso,
          };
        })
      );

      setSending(true);
      setChatError('');

      let rafId: number | null = null;
      let accumulatedText = '';
      let matchedCorpus: CorpusEntry[] = [];
      let hasNativeVoice = false;

      const flushStreamingContent = (contentToRender: string) => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantId ? { ...m, content: contentToRender } : m
                  ),
                }
              : c
          )
        );
      };

      const scheduleRenderFlush = () => {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          flushStreamingContent(accumulatedText);
        });
      };

      const controller = new AbortController();
      streamAbortRef.current = controller;
      userAbortedStreamRef.current = false;
      const timeoutId = window.setTimeout(() => controller.abort(), 45000);
      const reqId = `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const startedAt = performance.now();
      const elapsedMs = () => Math.round(performance.now() - startedAt);
      const SENSITIVE_HEADER_PATTERN =
        /(auth|token|secret|api[-_]?key|password|passwd|pwd|cookie|session|credential|x-push-endpoint)/i;
      const filterSafeHeadersForLog = (headers: Record<string, string>) =>
        Object.fromEntries(
          Object.entries(headers).filter(([key]) => !SENSITIVE_HEADER_PATTERN.test(key))
        );
      const redactSensitiveText = (value: string) =>
        value
          .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [MASKED]')
          .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[MASKED_API_KEY]')
          .replace(/(api[_-]?key|password|passwd|pwd|secret|token)\s*[:=]\s*[^\s,&"'}]+/gi, '$1=[MASKED]');

      const isDev = import.meta.env.DEV;
      if (isDev) {
        console.info(`[handleSendMessage:${reqId}] START`, {
          timestamp: nowIso,
          conversationId: convId,
          variantId: currentVariant,
          uiLanguage,
          responseLanguage,
          historyCount: historySnapshot.length,
          messageLength: text.length,
        });
      }

      try {
        const isBackgroundAtSend = typeof document !== 'undefined' && document.hidden;
        const requestHeaders: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-User-Timezone': getBrowserTimezone(),
          ...(await sessionHeader()),
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
          ...getOwnerAdminHeaders(adminToken),
          ...(push.enabled && push.prefs.aiReplies && push.pushEndpoint && isBackgroundAtSend
            ? {
                'X-Push-Endpoint': push.pushEndpoint,
                'X-Client-Background': '1',
              }
            : {}),
        };
        const requestBody = JSON.stringify({
          message: text,
          history: historySnapshot,
          variantId: currentVariant,
          uiLanguage,
          responseLanguage,
          targetLanguageCode: universalLanguage.code,
          targetLanguageName: `${universalLanguage.nativeName} (${universalLanguage.frenchName})`,
          fulaniDialectHint: universalLanguage.dialectInstruction,
          timezone: getBrowserTimezone(),
        });

        if (isDev) {
          console.info(`[handleSendMessage:${reqId}] REQUEST -> POST /api/chat/stream`, {
            safeHeaders: filterSafeHeadersForLog(requestHeaders),
            bodyBytes: requestBody.length,
            elapsedMs: elapsedMs(),
          });
        }

        const resp = await fetch('/api/chat/stream', {
          method: 'POST',
          credentials: 'same-origin',
          headers: requestHeaders,
          body: requestBody,
          signal: controller.signal,
        });

        const contentType = resp.headers.get('Content-Type') || '';
        const rawResponseHeaders: Record<string, string> = {};
        resp.headers.forEach((value, key) => {
          rawResponseHeaders[key] = value;
        });

        if (isDev) {
          console.info(`[handleSendMessage:${reqId}] RESPONSE <- /api/chat/stream`, {
            status: resp.status,
            statusText: resp.statusText,
            ok: resp.ok,
            contentType,
            hasBody: Boolean(resp.body),
            safeHeaders: filterSafeHeadersForLog(rawResponseHeaders),
            elapsedMs: elapsedMs(),
          });
        }

        if (!resp.ok || !contentType.includes('text/event-stream') || !resp.body) {
          const rawErrorBody = await resp.text().catch(() => '');
          console.warn(`[handleSendMessage:${reqId}] RAW NON-SSE/ERROR BODY (before JSON.parse)`, {
            status: resp.status,
            contentType,
            rawLength: rawErrorBody.length,
            rawBody: redactSensitiveText(rawErrorBody),
            elapsedMs: elapsedMs(),
          });
          let errData: Record<string, unknown> = {};
          if (rawErrorBody) {
            try {
              errData = JSON.parse(rawErrorBody) as Record<string, unknown>;
            } catch (parseErr) {
              console.warn(`[handleSendMessage:${reqId}] JSON.parse failed on error body`, parseErr);
            }
          }
          if (errData.banned === true || resp.status === 403) announceAccessChange();
          if (resp.status === 429 && errData.code === 'FREE_QUOTA_EXCEEDED') {
            aiQuotaHook.notifyQuotaExceeded(errData.quota as AiQuotaStatus | undefined);
          }
          throw new Error(
            (typeof errData.error === 'string' && errData.error) ||
              `Erreur serveur lors de la réponse IA (HTTP ${resp.status}).`
          );
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = '';
        let rawSseContent = '';
        let chunkCount = 0;
        let frameCount = 0;
        let streamError: string | null = null;
        let receivedDoneEvent = false;

        const processSseFrame = (rawFrame: string) => {
          frameCount += 1;
          const lines = rawFrame.split(/\r?\n/);
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }
          if (dataLines.length === 0) {
            if (isDev) {
              console.debug(`[handleSendMessage:${reqId}] SSE frame #${frameCount} without data`, {
                rawFrame,
              });
            }
            return;
          }
          const rawData = dataLines.join('\n');
          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(rawData);
          } catch (parseErr) {
            console.warn(
              `[handleSendMessage:${reqId}] SSE frame #${frameCount} JSON.parse failed`,
              { eventName, rawData, parseErr }
            );
            return;
          }

          if (eventName === 'meta' && Array.isArray(parsed.matchedCorpus)) {
            matchedCorpus = parsed.matchedCorpus as CorpusEntry[];
            if (isDev) {
              console.debug(`[handleSendMessage:${reqId}] SSE meta`, {
                matchedCorpusCount: matchedCorpus.length,
                elapsedMs: elapsedMs(),
              });
            }
          } else if (eventName === 'delta' && typeof parsed.text === 'string') {
            const delta = parsed.text;
            const isFirstToken = accumulatedText.length === 0;
            accumulatedText += delta;
            if (isFirstToken) {
              if (isDev) {
                console.info(`[handleSendMessage:${reqId}] FIRST TOKEN`, {
                  elapsedMs: elapsedMs(),
                  firstDeltaPreview: delta.slice(0, 80),
                });
              }
              // Render the very first words immediately with zero frame delay
              flushStreamingContent(accumulatedText);
            } else {
              scheduleRenderFlush();
            }
            options?.onToken?.(delta, accumulatedText);
          } else if (eventName === 'done') {
            receivedDoneEvent = true;
            if (typeof parsed.reply === 'string' && parsed.reply.trim()) {
              accumulatedText = parsed.reply.trim();
            }
            if (Array.isArray(parsed.matchedCorpus)) {
              matchedCorpus = parsed.matchedCorpus as CorpusEntry[];
            }
            hasNativeVoice = Boolean(parsed.hasNativeVoice);
            if (parsed.quota && typeof parsed.quota === 'object') {
              void aiQuotaHook.refreshQuota();
            }
            if (isDev) {
              console.info(`[handleSendMessage:${reqId}] SSE done`, {
                replyLength: accumulatedText.length,
                hasNativeVoice,
                elapsedMs: elapsedMs(),
              });
            }
          } else if (eventName === 'error') {
            streamError =
              typeof parsed.error === 'string'
                ? parsed.error
                : 'Erreur serveur lors de la réponse IA.';
            console.error(`[handleSendMessage:${reqId}] SSE error event`, {
              parsed,
              elapsedMs: elapsedMs(),
            });
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunkCount += 1;
          const decodedChunk = decoder.decode(value, { stream: true });
          rawSseContent += decodedChunk;
          if (isDev) {
            console.debug(`[handleSendMessage:${reqId}] RAW SSE CHUNK #${chunkCount} (before parse)`, {
              bytes: value?.byteLength ?? 0,
              rawChunk: redactSensitiveText(decodedChunk),
              elapsedMs: elapsedMs(),
            });
          }
          sseBuffer += decodedChunk;
          const frames = sseBuffer.split(/\r?\n\r?\n/);
          sseBuffer = frames.pop() ?? '';
          for (const frame of frames) {
            if (frame.trim()) processSseFrame(frame);
          }
        }
        const trailingDecoded = decoder.decode();
        if (trailingDecoded) {
          rawSseContent += trailingDecoded;
          sseBuffer += trailingDecoded;
        }
        if (sseBuffer.trim()) {
          const remainingFrames = sseBuffer.split(/\r?\n\r?\n/);
          for (const frame of remainingFrames) {
            if (frame.trim()) processSseFrame(frame);
          }
        }

        if (isDev) {
          console.info(`[handleSendMessage:${reqId}] STREAM ENDED (raw summary)`, {
            chunkCount,
            frameCount,
            receivedDoneEvent,
            streamError,
            accumulatedLength: accumulatedText.length,
            rawSseLength: rawSseContent.length,
            rawSseContent: redactSensitiveText(rawSseContent),
            elapsedMs: elapsedMs(),
          });
        }

        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }

        if (streamError) {
          throw new Error(streamError);
        }

        let finalContent = accumulatedText.trim();

        // Automatic resilience fallback: if the SSE stream closed prematurely without any text
        // (e.g. proxy interruption), transparently retry once via the unary /api/chat endpoint.
        if (!finalContent) {
          console.warn(`[handleSendMessage:${reqId}] EMPTY SSE CONTENT -> FALLBACK POST /api/chat`, {
            safeHeaders: filterSafeHeadersForLog(requestHeaders),
            receivedDoneEvent,
            elapsedMs: elapsedMs(),
          });
          const fallbackResp = await fetch('/api/chat', {
            method: 'POST',
            credentials: 'same-origin',
            headers: requestHeaders,
            body: requestBody,
            signal: controller.signal,
          });
          const rawFallbackBody = await fallbackResp.text().catch(() => '');
          if (isDev) {
            console.info(`[handleSendMessage:${reqId}] FALLBACK RESPONSE <- /api/chat (raw before JSON.parse)`, {
              status: fallbackResp.status,
              statusText: fallbackResp.statusText,
              ok: fallbackResp.ok,
              contentType: fallbackResp.headers.get('Content-Type') || '',
              rawLength: rawFallbackBody.length,
              rawBody: redactSensitiveText(rawFallbackBody),
              elapsedMs: elapsedMs(),
            });
          }
          let fallbackData: Record<string, unknown> = {};
          if (rawFallbackBody) {
            try {
              fallbackData = JSON.parse(rawFallbackBody) as Record<string, unknown>;
            } catch (parseErr) {
              console.warn(`[handleSendMessage:${reqId}] FALLBACK JSON.parse failed`, parseErr);
            }
          }
          if (!fallbackResp.ok) {
            if (fallbackResp.status === 429 && fallbackData.code === 'FREE_QUOTA_EXCEEDED') {
              aiQuotaHook.notifyQuotaExceeded(fallbackData.quota as AiQuotaStatus | undefined);
            }
            throw new Error(
              (typeof fallbackData.error === 'string' && fallbackData.error) ||
                (!receivedDoneEvent
                  ? `Flux interrompu avant la réponse du modèle IA (HTTP ${fallbackResp.status}).`
                  : `Réponse vide reçue du modèle IA (HTTP ${fallbackResp.status}).`)
            );
          }
          if (fallbackData.quota && typeof fallbackData.quota === 'object') {
            void aiQuotaHook.refreshQuota();
          }
          finalContent =
            typeof fallbackData.reply === 'string' ? fallbackData.reply.trim() : '';
          if (Array.isArray(fallbackData.matchedCorpus)) {
            matchedCorpus = fallbackData.matchedCorpus as CorpusEntry[];
          }
          hasNativeVoice = Boolean(fallbackData.hasNativeVoice);
          if (finalContent) {
            flushStreamingContent(finalContent);
            options?.onToken?.(finalContent, finalContent);
          }
        }

        if (!finalContent) {
          throw new Error(
            receivedDoneEvent
              ? 'Réponse vide reçue du modèle IA. Veuillez réessayer.'
              : 'Connexion interrompue avant la réception de la réponse IA. Veuillez réessayer.'
          );
        }

        const assistantMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content: finalContent,
          variantId: currentVariant,
          responseLanguage,
          createdAt: new Date().toISOString(),
          matchedCorpusCount: matchedCorpus.length,
          matchedCorpusIds: matchedCorpus.map((m) => m.id),
          hasNativeVoice,
          uncertaintyNotice: true,
          streaming: false,
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m) => (m.id === assistantId ? assistantMsg : m)),
                  updatedAt: new Date().toISOString(),
                }
              : c
          )
        );

        // If the user switched tabs while waiting for the AI reply, show a Service Worker alert
        if (
          typeof document !== 'undefined' &&
          document.hidden &&
          push.enabled &&
          push.prefs.aiReplies &&
          !isBackgroundAtSend
        ) {
          const preview =
            assistantMsg.content.length > 120
              ? `${assistantMsg.content.slice(0, 117)}…`
              : assistantMsg.content;
          void push.showLocalNotification(
            UI_STRINGS[uiLanguage].pushNotifAiTitle,
            preview,
            '/?tab=chat',
            'pulaar-ai-reply'
          );
        }

        if (isDev) {
          console.info(`[handleSendMessage:${reqId}] SUCCESS`, {
            finalLength: finalContent.length,
            matchedCorpusCount: matchedCorpus.length,
            hasNativeVoice,
            elapsedMs: elapsedMs(),
          });
        }

        return assistantMsg;
      } catch (err) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        const isAbort =
          (err instanceof DOMException && err.name === 'AbortError') ||
          (err instanceof Error && err.name === 'AbortError');

        if (isAbort && userAbortedStreamRef.current) {
          const partialText = accumulatedText.trim();
          if (partialText) {
            const partialReply: ChatMessage = {
              id: assistantId,
              role: 'assistant',
              content: partialText,
              variantId: currentVariant,
              responseLanguage,
              createdAt: new Date().toISOString(),
              matchedCorpusCount: matchedCorpus.length,
              matchedCorpusIds: matchedCorpus.map((m) => m.id),
              hasNativeVoice,
              uncertaintyNotice: true,
              streaming: false,
            };
            setConversations((prev) =>
              prev.map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      messages: c.messages.map((m) => (m.id === assistantId ? partialReply : m)),
                      updatedAt: new Date().toISOString(),
                    }
                  : c
              )
            );
            return partialReply;
          }
          setConversations((prev) =>
            prev.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: c.messages.filter((m) => m.id !== assistantId),
                    updatedAt: new Date().toISOString(),
                  }
                : c
            )
          );
          return null;
        }

        const msg = isAbort
          ? 'Délai d’attente dépassé (45 s) : le serveur IA n’a pas répondu à temps. Veuillez réessayer.'
          : err instanceof Error
          ? err.message
          : 'Erreur réseau lors de la communication avec le serveur.';
        console.error(`[handleSendMessage:${reqId}] ERROR`, {
          isAbort,
          errorName: err instanceof Error ? err.name : 'UnknownError',
          message: redactSensitiveText(msg),
          elapsedMs: elapsedMs(),
        });
        setChatError(msg);
        const errReply: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content: msg,
          variantId: currentVariant,
          createdAt: new Date().toISOString(),
          error: true,
          streaming: false,
        };
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map((m) => (m.id === assistantId ? errReply : m)),
                  updatedAt: new Date().toISOString(),
                }
              : c
          )
        );
        return errReply;
      } finally {
        window.clearTimeout(timeoutId);
        if (streamAbortRef.current === controller) {
          streamAbortRef.current = null;
        }
        userAbortedStreamRef.current = false;
        isSendingRef.current = false;
        setSending(false);
        if (import.meta.env.DEV) {
          console.debug(`[handleSendMessage:${reqId}] FINALLY`, { elapsedMs: elapsedMs() });
        }
      }
    },
    [
      activeConversation,
      adminToken,
      aiQuotaHook,
      billingToken,
      push,
      responseLanguage,
      uiLanguage,
      universalLanguage,
    ]
  );

  const navLabels = CORE_NAV_LABELS[uiLanguage];

  const tabTitleMap: Record<ActiveTab, string> = {
    home: navLabels.home,
    chat: navLabels.chat,
    translate: navLabels.translate,
    converter: navLabels.converter,
    vision: navLabels.vision,
    learn: navLabels.learn,
    culture: navLabels.culture,
    corpus: navLabels.corpus,
    favorites: navLabels.favorites,
    accessibility: navLabels.accessibility,
    subscriptions: navLabels.subscriptions,
    encyclopedia: navLabels.encyclopedia,
    museum: navLabels.museum,
    tools: navLabels.tools,
    open_letter: navLabels.open_letter,
  };

  const showMobileBottomNav = !calmReading && !isFullscreen;
  const isHomeTab = activeTab === 'home';

  const handleHandsFreeIntent = useCallback(
    async (
      intent: HandsFreeIntent,
      helpers: {
        speak: (text: string) => Promise<void>;
        setLastTopic: (topic: string | null) => void;
        lastTopic: string | null;
        lastSpokenText: string | null;
        setPaused: (paused: boolean) => void;
        disableHandsFree: () => void;
      }
    ) => {
      const languageCycle: UILanguage[] = ['fr', 'ff', 'en', 'ar', 'zh', 'ru'];
      const languageNames: Record<UILanguage, string> = {
        fr: 'français',
        ff: 'pulaar',
        en: 'anglais',
        ar: 'arabe',
        zh: 'chinois',
        ru: 'russe',
      };

      const sendPromptAndSpeak = async (prompt: string, introAnnouncement?: string) => {
        setActiveTab('chat');
        if (introAnnouncement) {
          await helpers.speak(introAnnouncement);
        }
        const reply = await handleSendMessage(prompt);
        if (reply && !reply.error && reply.content.trim()) {
          const cleanSpeakable = reply.content
            .replace(/[#*_`>]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 950);
          await helpers.speak(cleanSpeakable);
        }
      };

      switch (intent.type) {
        case 'disable_hands_free':
          await helpers.speak(
            uiLanguage === 'ff'
              ? 'Mbaydi alaa juuɗe uddaama.'
              : 'Mode mains libres désactivé.'
          );
          helpers.disableHandsFree();
          return;

        case 'stop_speaking':
          stopGlobalCharonAudio();
          return;

        case 'pause':
          helpers.setPaused(true);
          return;

        case 'resume':
          helpers.setPaused(false);
          await helpers.speak(
            uiLanguage === 'ff'
              ? 'Mi fuɗɗitiima heɗaade ma.'
              : 'Je reprends. Je vous écoute.'
          );
          return;

        case 'repeat':
          if (helpers.lastSpokenText) {
            await helpers.speak(helpers.lastSpokenText);
          } else {
            await helpers.speak(
              `Vous êtes actuellement sur ${tabTitleMap[activeTab]}. Que souhaitez-vous faire ?`
            );
          }
          return;

        case 'speed_down': {
          const nextRate = Math.max(0.7, Math.round((speechRate - 0.15) * 20) / 20);
          setSpeechRate(nextRate);
          await helpers.speak(
            `D’accord, je parle moins vite. Vitesse réglée à ${Math.round(nextRate * 100)} pour cent.`
          );
          return;
        }

        case 'speed_up': {
          const nextRate = Math.min(1.4, Math.round((speechRate + 0.15) * 20) / 20);
          setSpeechRate(nextRate);
          await helpers.speak(
            `D’accord, je parle plus vite. Vitesse réglée à ${Math.round(nextRate * 100)} pour cent.`
          );
          return;
        }

        case 'volume_up': {
          const nextVol = Math.min(1, Math.round((speechVolume + 0.2) * 20) / 20);
          setSpeechVolume(nextVol);
          await helpers.speak(
            `Volume augmenté à ${Math.round(nextVol * 100)} pour cent.`
          );
          return;
        }

        case 'volume_down': {
          const nextVol = Math.max(0.2, Math.round((speechVolume - 0.2) * 20) / 20);
          setSpeechVolume(nextVol);
          await helpers.speak(
            `Volume baissé à ${Math.round(nextVol * 100)} pour cent.`
          );
          return;
        }

        case 'go_back': {
          const prevTab = tabHistoryRef.current.pop() || 'home';
          skippingHistoryPushRef.current = true;
          setActiveTab(prevTab);
          await helpers.speak(`Retour sur ${tabTitleMap[prevTab]}.`);
          return;
        }

        case 'go_home':
          setActiveTab('home');
          await helpers.speak(
            uiLanguage === 'ff' ? 'Jaɓɓorgo Pulaar udditaama.' : 'Retour à l’accueil de Pulaar.'
          );
          return;

        case 'add_favorite': {
          const subject = helpers.lastTopic || tabTitleMap[activeTab];
          const itemId = `hf-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;
          const added = toggleFavorite({
            type: 'culture',
            itemId,
            pulaarText: subject,
            secondaryText: helpers.lastSpokenText?.slice(0, 180) || `Section ${tabTitleMap[activeTab]}`,
            titleFr: subject,
            titlePulaar: subject,
            metaLabelFr: 'Enregistré en mode mains libres',
            metaLabelFf: 'Mooftaama e mbaydi alaa juuɗe',
            category: 'mains_libres',
          });
          await helpers.speak(
            added
              ? `${subject} a été ajouté à vos favoris.`
              : `${subject} a été retiré de vos favoris.`
          );
          return;
        }

        case 'change_language': {
          const nextLang =
            intent.targetLanguage ||
            languageCycle[(languageCycle.indexOf(uiLanguage) + 1) % languageCycle.length];
          setUiLanguage(nextLang);
          await helpers.speak(`Langue changée en ${languageNames[nextLang]}.`);
          return;
        }

        case 'open_alassane_konte':
          helpers.setLastTopic('Alassane Konte');
          setActiveTab('learn');
          window.setTimeout(() => {
            document
              .getElementById('alassane-konte-learn')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 180);
          await helpers.speak(
            uiLanguage === 'ff'
              ? ALASSANE_KONTE_PROFILE.speechTextFf
              : uiLanguage === 'en'
              ? ALASSANE_KONTE_PROFILE.speechTextEn
              : ALASSANE_KONTE_PROFILE.speechTextFr
          );
          return;

        case 'search_topic':
          helpers.setLastTopic(intent.query);
          setEncyclopediaTarget({
            section: intent.encyclopediaSection,
            articleId: null,
            villageQuery: intent.isVillageOrCity ? intent.query : '',
            liveQuery: intent.query,
          });
          setActiveTab('encyclopedia');
          await helpers.speak(
            `Je recherche ${intent.query} dans l’encyclopédie Pulaar. Les photographies et les explications s’affichent. Vous pouvez ensuite me dire : raconte-moi son histoire, montre-moi les photographies, ou décris-moi ce paysage.`
          );
          return;

        case 'show_photos': {
          const topic = intent.topic || helpers.lastTopic;
          if (topic) {
            helpers.setLastTopic(topic);
            setEncyclopediaTarget({
              section: 'villes',
              articleId: null,
              villageQuery: topic,
              liveQuery: topic,
            });
            setActiveTab('encyclopedia');
            await helpers.speak(
              `Voici les photographies disponibles pour ${topic}. Dites décris-moi ce paysage si vous souhaitez une description vocale détaillée.`
            );
          } else {
            setActiveTab('encyclopedia');
            await helpers.speak(
              'J’ouvre l’encyclopédie visuelle. De quel lieu, pays ou sujet souhaitez-vous voir les photographies ?'
            );
          }
          return;
        }

        case 'tell_history': {
          const topic = intent.topic || helpers.lastTopic;
          if (topic) {
            helpers.setLastTopic(topic);
            await sendPromptAndSpeak(
              `Raconte-moi l’histoire vivante et authentique de ${topic} (origines, repères culturels et importance en lien avec le monde peul si pertinent), de façon claire et fluide pour une lecture vocale.`,
              `Je vous raconte l’histoire de ${topic}.`
            );
          } else {
            await helpers.speak(
              'De quel village, pays ou personnage souhaitez-vous connaître l’histoire ?'
            );
          }
          return;
        }

        case 'describe_landscape': {
          const topic = intent.topic || helpers.lastTopic;
          const targetLabel = topic || tabTitleMap[activeTab];
          await sendPromptAndSpeak(
            `Fais une audiodescription vivante, chaleureuse et précise du paysage, de l’architecture, des couleurs et de l’atmosphère de ${targetLabel}, adaptée à une personne aveugle ou malvoyante.`,
            `Je vous décris le paysage de ${targetLabel}.`
          );
          return;
        }

        case 'explain_more': {
          const topic = intent.topic || helpers.lastTopic || tabTitleMap[activeTab];
          await sendPromptAndSpeak(
            `Explique-moi plus en détail ${topic}, avec des exemples concrets et un vocabulaire pulaar utile.`,
            `Je vous explique davantage sur ${topic}.`
          );
          return;
        }

        case 'continue': {
          const topic = helpers.lastTopic;
          if (topic) {
            await sendPromptAndSpeak(
              `Continue ton explication sur ${topic} avec la suite des informations essentielles, culturelles et géographiques.`,
              `Je continue sur ${topic}.`
            );
          } else {
            await helpers.speak(
              'Je suis prêt à continuer. Dites-moi quel sujet ou quelle rubrique vous souhaitez explorer.'
            );
          }
          return;
        }

        case 'next_question':
          if (activeTab === 'tools') {
            setActiveToolSection('quiz');
            await helpers.speak(
              'Voici l’espace Quiz Infinis. Vous pouvez aussi me poser directement votre question suivante.'
            );
          } else {
            await sendPromptAndSpeak(
              'Pose-moi une nouvelle question courte et ludique sur la langue pulaar, la culture peule ou la géographie du monde, avec la bonne réponse expliquée à la fin.',
              'Voici la question suivante.'
            );
          }
          return;

        case 'navigate':
          if (intent.toolSection) {
            setActiveToolSection(intent.toolSection);
          }
          if (intent.learnSection) {
            setLearnTargetSection({ section: intent.learnSection, nonce: Date.now() });
          }
          if (intent.encyclopediaSection) {
            setEncyclopediaTarget({
              section: intent.encyclopediaSection,
              articleId: null,
              villageQuery: '',
              liveQuery: '',
            });
          }
          setActiveTab(intent.tab);
          await helpers.speak(`J’ouvre ${intent.labelFr}.`);
          return;

        case 'ask_question':
          helpers.setLastTopic(intent.prompt.slice(0, 64));
          await sendPromptAndSpeak(intent.prompt);
          return;
      }
    },
    [
      activeTab,
      handleSendMessage,
      setSpeechRate,
      setSpeechVolume,
      speechRate,
      speechVolume,
      tabTitleMap,
      toggleFavorite,
      uiLanguage,
    ]
  );

  const handsFree = useHandsFreeVoiceControl({
    activeTab,
    uiLanguage,
    billingToken,
    onExecuteIntent: handleHandsFreeIntent,
  });

  return (
    <AccessControlProvider
      activeTab={activeTab}
      verifiedSubscription={verifiedSubscription}
      adminToken={adminToken}
      onOpenSubscriptions={() => setActiveTab('subscriptions')}
      onOpenEmergencyAccessibility={() => setActiveTab('accessibility')}
    >
    <div
      className={`flex h-dvh w-full overflow-hidden transition-colors ${
        calmReading
          ? 'bg-[#FAF7F0] text-[#182420] dark:bg-[#0D231B] dark:text-[#F5F1E8]'
          : 'bg-[#FAF7F0] text-[#182420] dark:bg-[#0B1F17] dark:text-[#F5F1E8]'
      }`}
    >
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeToolSection={activeToolSection}
        onSelectToolSection={handleOpenToolSection}
        onSelectTrades={handleOpenTrades}
        uiLanguage={uiLanguage}
        conversations={conversations}
        activeConversationId={activeConversation?.id || ''}
        onSelectConversation={setActiveConversationId}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        hiddenDesktop={isFullscreen || calmReading}
        onOpenSettings={() => setSettingsOpen(true)}
        voiceFaqOpenExternal={voiceFaqFromSettings}
        onCloseVoiceFaqExternal={() => setVoiceFaqFromSettings(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header
          className={`relative z-30 min-h-[58px] py-1.5 shrink-0 border-b px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 transition-colors ${
            calmReading
              ? 'bg-[#FAF7F0]/95 dark:bg-[#102A20]/95 border-[#E7E1D4] dark:border-[#1F4435]'
              : 'bg-white/90 dark:bg-[#102A20]/95 backdrop-blur-md border-[#E7E1D4] dark:border-[#1F4435]'
          }`}
        >
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className={`${
                calmReading ? '' : 'lg:hidden'
              } p-2 -ml-1 rounded-xl text-[#0D3B2E] dark:text-[#D4B059] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25] min-h-[44px] min-w-[44px] flex items-center justify-center`}
            >
              <Menu className="w-5 h-5" />
            </button>
            <HeaderLogoWithSecretTap
              appTitle={t.appTitle}
              alwaysVisible={isHomeTab || isFullscreen || calmReading}
              onGoHome={() => setActiveTab('home')}
            />
            {!isHomeTab && (
              <span className="hidden lg:inline font-display text-base font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] whitespace-nowrap">
                {isFullscreen || calmReading ? `· ${tabTitleMap[activeTab]}` : tabTitleMap[activeTab]}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button asChild variant="ghost" size="icon" title="Mon compte Pulaagu"><Link to="/auth" aria-label="Mon compte Pulaagu"><UserRound /></Link></Button>
            {/* Discreet Owner Admin button — ONLY rendered when Owner is authenticated */}
            {adminToken && (
              <button
                type="button"
                onClick={() => setOwnerAdminOpen(true)}
                title="Espace Propriétaire Pulaagu (accès Premium illimité actif)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#0D3B2E] text-[#EED285] border border-[#D4B059]/60 hover:bg-[#14503E] transition-colors whitespace-nowrap min-h-[36px] shrink-0"
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {isHomeTab ? (
              <>
                {/* Serene Home Top Bar: Optional Hands-Free Toggle + Accessibility Quick Menu + Universal Language Selector */}
                <HandsFreeHeaderToggle
                  enabled={handsFree.enabled}
                  status={handsFree.status}
                  uiLanguage={uiLanguage}
                  onToggle={handsFree.toggleEnabled}
                />

                <AccessibilityQuickMenuButton
                  uiLanguage={uiLanguage}
                  ariaLabel={navLabels.accessibility}
                  onOpenFullHub={() => setActiveTab('accessibility')}
                />

                <LanguageSelector
                  value={uiLanguage}
                  onChange={setUiLanguage}
                  onSelectFulaniVariant={handleChangeVariant}
                  ariaLabel={t.languageSwitchLabel}
                />
              </>
            ) : (
              <>
                {calmReading && (
                  <button
                    type="button"
                    onClick={() => setCalmReading(false)}
                    aria-label={t.calmReadingExit}
                    title={t.calmReadingExit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F6EFE0] hover:bg-[#EDE2CA] text-[#0D3B2E] border border-[#B8923A]/35 dark:bg-[#1A2B24] dark:hover:bg-[#23372E] dark:text-[#D4B059] dark:border-[#D4B059]/30 transition-colors whitespace-nowrap min-h-[36px]"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.calmReadingShort}</span>
                    <span aria-hidden="true" className="opacity-50">·</span>
                    <span>{t.fullscreenExitShort}</span>
                  </button>
                )}

                <HandsFreeHeaderToggle
                  enabled={handsFree.enabled}
                  status={handsFree.status}
                  uiLanguage={uiLanguage}
                  onToggle={handsFree.toggleEnabled}
                />

                <AccessibilityQuickMenuButton
                  uiLanguage={uiLanguage}
                  ariaLabel={navLabels.accessibility}
                  onOpenFullHub={() => setActiveTab('accessibility')}
                />

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={isDark ? navLabels.switchToLight : navLabels.switchToDark}
                  title={isDark ? navLabels.themeLight : navLabels.themeDark}
                  className="inline-flex items-center justify-center p-2 rounded-xl text-xs font-semibold bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#D4B059] dark:border-[#21362D] transition-colors min-h-[44px] min-w-[44px] shrink-0"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4 shrink-0" />
                  ) : (
                    <Moon className="w-4 h-4 shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  aria-label={navLabels.settings}
                  title={navLabels.settings}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#F3EFE6] dark:border-[#21362D] transition-colors whitespace-nowrap min-h-[44px] min-w-[44px] shrink-0"
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{navLabels.settings}</span>
                </button>

                {!calmReading && (
                  <LanguageSelector
                    value={uiLanguage}
                    onChange={setUiLanguage}
                    onSelectFulaniVariant={handleChangeVariant}
                    ariaLabel={t.languageSwitchLabel}
                  />
                )}
              </>
            )}
          </div>
        </header>

        <HandsFreeStatusStrip
          enabled={handsFree.enabled}
          status={handsFree.status}
          paused={handsFree.paused}
          interimTranscript={handsFree.interimTranscript}
          lastTranscript={handsFree.lastTranscript}
          lastTopic={handsFree.lastTopic}
          statusMessage={handsFree.statusMessage}
          uiLanguage={uiLanguage}
          onTogglePause={() => handsFree.setPaused(!handsFree.paused)}
          onDisable={handsFree.disable}
        />

        <main className={`flex-1 overflow-y-auto ${showMobileBottomNav ? 'pb-20 lg:pb-0' : ''}`}>
          {!verifiedSubscription?.entitlements?.active && !accountIsSubscribed && trialRemaining <= 0 && (
            <FreeTrialBadge remaining={trialRemaining} onSubscribe={() => setActiveTab('subscriptions')} />
          )}
          {isScreenTimeLockedTab(activeTab, screenTime.blocked, screenTime.dismissed) ? (
            <ScreenTimeLock
              usedSeconds={screenTime.usedSeconds}
              limitMinutes={screenTime.limitMinutes}
              onFreeAccess={screenTime.dismiss}
            />
          ) : isTabLocked(activeTab, trialRemaining, accountIsSubscribed || Boolean(verifiedSubscription?.entitlements?.active)) ? (
            <FreeTrialLock onSubscribe={() => setActiveTab('subscriptions')} onHome={() => setActiveTab('home')} />
          ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              variants={TAB_VIEW_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="h-full"
            >
              <WorkspaceFreeLockGate activeTab={activeTab} featureLabel={tabTitleMap[activeTab]}>
              {activeTab === 'home' && (
                <HomeWorkspace
                  uiLanguage={uiLanguage}
                  activeVariantId={activeVariantId}
                  conversations={conversations}
                  activeConversationId={activeConversation?.id || ''}
                  favoritesCount={favorites.length}
                  corpusCount={corpusEntries.length}
                  billingToken={billingToken}
                  onNavigateTab={setActiveTab}
                  onOpenAfricaRegion={(region) => {
                    setSelectedAfricaRegion(region);
                    setActiveTab('culture');
                  }}
                  onOpenEncyclopedia={(
                    section = 'pays',
                    articleId = null,
                    villageQuery = '',
                    liveQuery = ''
                  ) => {
                    setEncyclopediaTarget({ section, articleId, villageQuery, liveQuery });
                    setActiveTab('encyclopedia');
                  }}
                  onOpenMuseum={() => setActiveTab('museum')}
                  onOpenTrades={handleOpenTrades}
                  onOpenToolSection={handleOpenToolSection}
                  onResumeConversation={(convId) => {
                    setActiveConversationId(convId);
                    setActiveTab('chat');
                  }}
                  onNewConversation={() => {
                    handleNewConversation();
                    setActiveTab('chat');
                  }}
                  onQuickPrompt={(prompt) => {
                    setActiveTab('chat');
                    void handleSendMessage(prompt);
                  }}
                />
              )}

              {activeTab === 'chat' && (
                <ChatWorkspace
                  conversationId={activeConversation?.id || ''}
                  conversationTitle={activeConversation?.title || 'Nouvelle discussion'}
                  conversationCreatedAt={activeConversation?.createdAt}
                  conversationUpdatedAt={activeConversation?.updatedAt}
                  onDeleteConversation={handleDeleteConversation}
                  uiLanguage={uiLanguage}
                  variantId={activeVariantId}
                  onChangeVariant={handleChangeVariant}
                  responseLanguage={responseLanguage}
                  onChangeResponseLanguage={setResponseLanguage}
                  messages={activeConversation?.messages || []}
                  onSendMessage={handleSendMessage}
                  onStopStreaming={() => {
                    if (streamAbortRef.current) {
                      userAbortedStreamRef.current = true;
                      streamAbortRef.current.abort();
                    }
                  }}
                  onRateMessage={handleRateMessage}
                  sending={sending}
                  errorMsg={chatError}
                  onClearError={() => setChatError('')}
                  onOpenCorrectionModal={(sourceText, pulaarText) =>
                    setModalState({ open: true, sourceText, pulaarText })
                  }
                  corpusEntries={corpusEntries}
                  onNativeVoiceSaved={loadCorpusAndVoices}
                  billingToken={billingToken}
                  isFullscreen={isFullscreen}
                  aiQuota={aiQuota}
                  onOpenSubscriptions={() => setActiveTab('subscriptions')}
                  onOpenVision={() => setActiveTab('vision')}
                  onMarkAiActivity={aiQuotaHook.markActivity}
                />
              )}

              {activeTab === 'translate' && (
                <div className="w-full">
                  <TranslateHubWorkspace
                    uiLanguage={uiLanguage}
                    variantId={activeVariantId}
                    onChangeVariant={handleChangeVariant}
                    onOpenCorrectionModal={(sourceText, pulaarText) =>
                      setModalState({ open: true, sourceText, pulaarText })
                    }
                    onOpenConverter={() => setActiveTab('converter')}
                    onOpenExploreImages={() => setActiveTab('vision')}
                    billingToken={billingToken}
                  />
                </div>
              )}

              {activeTab === 'converter' && (
                <div className="w-full">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('translate')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{navLabels.translate}</span>
                    </button>
                  </div>
                  <ConverterWorkspace
                    uiLanguage={uiLanguage}
                    variantId={activeVariantId}
                    onChangeVariant={handleChangeVariant}
                    corpusEntries={corpusEntries}
                    onOpenCorrectionModal={(sourceText, pulaarText) =>
                      setModalState({ open: true, sourceText, pulaarText })
                    }
                    billingToken={billingToken}
                  />
                </div>
              )}

              {activeTab === 'vision' && (
                <div className="w-full">
                  <section className="bg-[#06261C] text-[#FAF5EA] border-b border-[#C5983D]/35">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-end justify-between gap-4">
                      <div className="space-y-1.5 max-w-2xl">
                        <p className="text-xs font-medium text-[#E5C675]">
                          {uiLanguage === 'ff'
                            ? 'Yiytude nate · Kuuje, leɗɗe e mahdiiji'
                            : 'Explorer les images · Objets, plantes, monuments & œuvres'}
                        </p>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
                          {navLabels.vision}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#FAF5EA]/80 leading-relaxed">
                          {uiLanguage === 'fr'
                            ? 'Un espace dédié à la découverte visuelle du monde en pulaar et en français, séparé de la traduction de texte.'
                            : 'A dedicated visual discovery space in Pulaar and French, separated from text translation.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('translate')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#FAF5EA]/10 hover:bg-[#FAF5EA]/16 border border-[#E5C675]/35 text-xs font-semibold text-[#F2D586] whitespace-nowrap shrink-0"
                      >
                        <span>
                          {uiLanguage === 'fr' ? 'Traduire un texte' : navLabels.translate}
                        </span>
                      </button>
                    </div>
                  </section>
                  <ImageRecognitionWorkspace
                    uiLanguage={uiLanguage}
                    variantId={activeVariantId}
                    onChangeVariant={handleChangeVariant}
                    onOpenCorrectionModal={(sourceText, pulaarText) =>
                      setModalState({ open: true, sourceText, pulaarText })
                    }
                    billingToken={billingToken}
                  />
                </div>
              )}

              {activeTab === 'learn' && (
                <div className="w-full">
                  <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#C5983D]/35">
                    <img
                      src={learningAfricanImg}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-top opacity-20"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-r from-[#052017]/95 via-[#06261C]/88 to-[#06261C]/75"
                    />
                    <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-1.5">
                      <p className="text-xs font-medium text-[#E5C675]">
                        {uiLanguage === 'ff'
                          ? 'Janngude · Alifba, limooje, jannde e yahrude yeeso'
                          : 'Apprendre · Alphabet · Chiffres · Prononciation · Leçons · Progression'}
                      </p>
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
                        {navLabels.learn}
                      </h1>
                    </div>
                  </section>
                  <EducationWorkspace
                    uiLanguage={uiLanguage}
                    variantId={activeVariantId}
                    billingToken={billingToken}
                    initialLearnTarget={learnTargetSection}
                    onOpenToolSection={handleOpenToolSection}
                    onOpenMuseum={() => setActiveTab('museum')}
                    onExploreLiveTopic={(topic) => {
                      setEncyclopediaTarget({
                        section: 'pays',
                        articleId: null,
                        villageQuery: '',
                        liveQuery: topic,
                      });
                      setActiveTab('encyclopedia');
                    }}
                  />
                </div>
              )}

              {activeTab === 'culture' && (
                <HeritageHubWorkspace
                  uiLanguage={uiLanguage}
                  billingToken={billingToken}
                  corpusCount={corpusEntries.length}
                  favoritesCount={favorites.length}
                  initialRegion={selectedAfricaRegion}
                  onOpenCorpus={() => setActiveTab('corpus')}
                  onOpenFavorites={() => setActiveTab('favorites')}
                  onOpenMuseum={() => setActiveTab('museum')}
                  onShareAncestorMemory={(sourceText, pulaarText) =>
                    setModalState({ open: true, sourceText, pulaarText })
                  }
                  onAskInChat={(prompt) => {
                    setActiveTab('chat');
                    void handleSendMessage(prompt);
                  }}
                  onOpenSubscriptions={() => setActiveTab('subscriptions')}
                  onOpenOpenLetter={() => setActiveTab('open_letter')}
                />
              )}

              {activeTab === 'open_letter' && (
                <OpenLetterEEHWorkspace
                  uiLanguage={uiLanguage}
                  activeVariantId={activeVariantId}
                  billingToken={billingToken}
                  onBack={() => setActiveTab('culture')}
                />
              )}

              {activeTab === 'corpus' && (
                <div className="w-full">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('culture')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{navLabels.culture}</span>
                    </button>
                  </div>
                  <CorpusWorkspace
                    uiLanguage={uiLanguage}
                    variantId={activeVariantId}
                    entries={corpusEntries}
                    nativeVoices={nativeVoices}
                    loading={corpusLoading}
                    billingToken={billingToken}
                    onAddEntry={(entry) => setCorpusEntries((prev) => [entry, ...prev])}
                    onUpdateEntry={(updated) =>
                      setCorpusEntries((prev) =>
                        prev.map((e) => (e.id === updated.id ? updated : e))
                      )
                    }
                    onValidateVoice={(updatedVoice) =>
                      setNativeVoices((prev) =>
                        prev.map((v) => (v.id === updatedVoice.id ? updatedVoice : v))
                      )
                    }
                  />
                </div>
              )}

              {activeTab === 'favorites' && (
                <div className="w-full">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('culture')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{navLabels.culture}</span>
                    </button>
                  </div>
                  <FavoritesWorkspace
                    uiLanguage={uiLanguage}
                    billingToken={billingToken}
                    onNavigateTab={setActiveTab}
                  />
                </div>
              )}

              {activeTab === 'accessibility' && (
                <AccessibilityHubWorkspace
                  uiLanguage={uiLanguage}
                  variantId={activeVariantId}
                  billingToken={billingToken}
                  push={push}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onOpenSubscriptions={() => setActiveTab('subscriptions')}
                  onSendTextToChat={(text) => {
                    setActiveTab('chat');
                    void handleSendMessage(text);
                  }}
                />
              )}

              {activeTab === 'encyclopedia' && (
                <UniversalEncyclopediaWorkspace
                  uiLanguage={uiLanguage}
                  variantId={activeVariantId}
                  billingToken={billingToken}
                  initialSection={encyclopediaTarget.section}
                  initialArticleId={encyclopediaTarget.articleId}
                  initialVillageQuery={encyclopediaTarget.villageQuery}
                  initialLiveQuery={encyclopediaTarget.liveQuery}
                  onOpenMuseum={() => setActiveTab('museum')}
                  onOpenTools={() => setActiveTab('tools')}
                  onOpenAccessibility={() => setActiveTab('accessibility')}
                  onOpenConverter={() => handleOpenToolSection('converter')}
                  onOpenSubscriptions={() => setActiveTab('subscriptions')}
                  onAskInChat={(prompt) => {
                    setActiveTab('chat');
                    void handleSendMessage(prompt);
                  }}
                />
              )}

              {activeTab === 'museum' && (
                <PapaMalickDiengMuseum
                  uiLanguage={uiLanguage}
                  onBack={() => setActiveTab('home')}
                  onOpenCraftArticle={(craftId) => {
                    setEncyclopediaTarget({ section: 'metiers', articleId: craftId });
                    setActiveTab('encyclopedia');
                  }}
                  onOpenLocationArticle={(locationId) => {
                    setEncyclopediaTarget({
                      section: locationId === 'senegal' ? 'pays' : 'villes',
                      articleId: locationId,
                    });
                    setActiveTab('encyclopedia');
                  }}
                />
              )}

              {activeTab === 'tools' && (
                <CommercialToolsWorkspace
                  uiLanguage={uiLanguage}
                  billingToken={billingToken}
                  initialTool={activeToolSection}
                />
              )}

              {activeTab === 'subscriptions' && (
                <div className="w-full">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('accessibility')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{navLabels.accessibility}</span>
                    </button>
                  </div>
                  <SubscriptionsWorkspace
                    uiLanguage={uiLanguage}
                    billingToken={billingToken}
                    verifiedSubscription={verifiedSubscription}
                    checkoutFeedback={checkoutFeedback}
                    verifyingCheckout={verifyingCheckout}
                    onSubscriptionUpdated={(sub, token) => {
                      setVerifiedSubscription(sub);
                      if (token) setBillingToken(token);
                    }}
                    onClearCheckoutFeedback={() => setCheckoutFeedback('')}
                  />
                </div>
              )}
              </WorkspaceFreeLockGate>
            </motion.div>
          </AnimatePresence>
          )}
        </main>
        {showMobileBottomNav && (
          <MobileBottomNav
            activeTab={activeTab}
            uiLanguage={uiLanguage}
            onSelectTab={setActiveTab}
          />
        )}
      </div>

      <ContributionModal
        key={`${modalState.open}-${modalState.sourceText.slice(0, 12)}`}
        isOpen={modalState.open}
        onClose={() => setModalState({ open: false, sourceText: '', pulaarText: '' })}
        defaultVariantId={activeVariantId}
        defaultSourceText={modalState.sourceText}
        defaultPulaarText={modalState.pulaarText}
        uiLanguage={uiLanguage}
        onSubmitted={(entry) => setCorpusEntries((prev) => [entry, ...prev])}
      />

      <UserSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        uiLanguage={uiLanguage}
        onChangeUiLanguage={setUiLanguage}
        responseLanguage={responseLanguage}
        onChangeResponseLanguage={setResponseLanguage}
        variantId={activeVariantId}
        conversations={conversations}
        activeConversationId={activeConversation?.id}
        billingToken={billingToken}
        aiQuota={aiQuota}
        onOpenVoiceFaq={() => setVoiceFaqFromSettings(true)}
        onNavigateTab={setActiveTab}
        onOpenOwnerAdmin={() => setOwnerAdminOpen(true)}
      />

      <OwnerAdminModal
        isOpen={ownerAdminOpen}
        onClose={() => setOwnerAdminOpen(false)}
        adminToken={adminToken}
        ownerEmail={adminOwnerEmail}
        onAuthenticated={(token, email) => {
          setOwnerAdminTokenMemory(token);
          setAdminToken(token);
          setAdminOwnerEmail(email);
        }}
        onLoggedOut={() => {
          setOwnerAdminTokenMemory(null);
          setAdminToken(null);
          setAdminOwnerEmail(null);
        }}
        onCorpusChanged={() => {
          void loadCorpusAndVoices();
        }}
        onQuotaRefresh={() => {
          void aiQuotaHook.refreshQuota();
        }}
      />

      <OfflineIndicator uiLanguage={uiLanguage} />
      <GlobalAccessibilityLiveLayer
        activeTab={activeTab}
        uiLanguage={uiLanguage}
        onNavigateTab={setActiveTab}
      />
      <CreatorPinModal />
    </div>
    </AccessControlProvider>
  );
}
