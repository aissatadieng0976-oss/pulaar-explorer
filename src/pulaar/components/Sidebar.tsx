import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  BookOpen,
  Brain,
  Briefcase,
  Calculator,
  Camera,
  Check,
  Coins,
  CreditCard,
  Database,
  Feather,
  FileDown,
  FileText,
  Frame,
  Globe,
  Hand,
  HelpCircle,
  History,
  Home,
  Languages,
  Loader2,
  MessageSquare,
  Mic,
  MoreVertical,
  Plus,
  Settings,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { PulaarLogo } from './Logo';
import { VoiceFaqModal } from './VoiceFaqModal';
import { useFavorites } from '../context/FavoritesContext';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import { getVoicePresetById } from '../data/voiceProfiles';
import {
  exportConversationAsPdf,
  exportConversationAsText,
} from '../lib/conversationExport';
import { UI_STRINGS } from '../data/i18n';
import { CORE_NAV_LABELS } from '../data/languages';
import { PULAAR_VARIANTS } from '../data/variants';
import { useAccessControl } from '../context/AccessControlContext';
import { useSecretFiveTap } from './AccessGateUI';
import type { ActiveTab, Conversation, UILanguage } from '../types/pulaar';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  activeToolSection?: 'calculator' | 'converter' | 'mental' | 'quiz';
  onSelectToolSection?: (tool: 'calculator' | 'converter' | 'mental' | 'quiz') => void;
  onSelectTrades?: () => void;
  uiLanguage: UILanguage;
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  hiddenDesktop?: boolean;
  onOpenSettings: () => void;
  voiceFaqOpenExternal?: boolean;
  onCloseVoiceFaqExternal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  activeToolSection = 'calculator',
  onSelectToolSection,
  onSelectTrades,
  uiLanguage,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  mobileOpen,
  onCloseMobile,
  hiddenDesktop = false,
  onOpenSettings,
  voiceFaqOpenExternal = false,
  onCloseVoiceFaqExternal,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [voiceFaqOpen, setVoiceFaqOpen] = useState(false);
  const { favorites, removeFavorite, setFocusedFavoriteId } = useFavorites();
  const { voicePreset } = useVoiceProfile();
  const activeVoicePreset = getVoicePresetById(voicePreset);

  const [openConvMenu, setOpenConvMenu] = useState<{
    convId: string;
    top: number;
    left: number;
  } | null>(null);
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null);
  const [exportFeedback, setExportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const convMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openConvMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (convMenuRef.current && !convMenuRef.current.contains(e.target as Node)) {
        setOpenConvMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenConvMenu(null);
      }
    };
    const handleScrollOrResize = () => {
      setOpenConvMenu(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [openConvMenu]);

  useEffect(() => {
    if (!exportFeedback) return;
    const timer = window.setTimeout(() => setExportFeedback(null), 2800);
    return () => window.clearTimeout(timer);
  }, [exportFeedback]);

  const handleToggleConvMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    convId: string
  ) => {
    e.stopPropagation();
    if (openConvMenu?.convId === convId) {
      setOpenConvMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 224;
    const menuHeight = 164;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const left = Math.min(
      Math.max(12, rect.right - menuWidth),
      viewportW - menuWidth - 12
    );
    const spaceBelow = viewportH - rect.bottom;
    const top =
      spaceBelow >= menuHeight + 12
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuHeight - 6);
    setOpenConvMenu({ convId, top, left });
  };

  const handleExportText = (conv: Conversation) => {
    try {
      exportConversationAsText(conv, uiLanguage);
      setOpenConvMenu(null);
      setExportFeedback({ type: 'success', message: t.exportSuccessTxt });
    } catch {
      setExportFeedback({ type: 'error', message: t.exportError });
    }
  };

  const handleExportPdf = async (conv: Conversation) => {
    setExportingPdfId(conv.id);
    try {
      await exportConversationAsPdf(conv, uiLanguage);
      setOpenConvMenu(null);
      setExportFeedback({ type: 'success', message: t.exportSuccessPdf });
    } catch {
      setExportFeedback({ type: 'error', message: t.exportError });
    } finally {
      setExportingPdfId(null);
    }
  };

  const activeMenuConversation = openConvMenu
    ? conversations.find((c) => c.id === openConvMenu.convId) || null
    : null;

  const nav = CORE_NAV_LABELS[uiLanguage];

  const navGroups: Array<{
    title: string;
    items: Array<{
      key: string;
      id: ActiveTab;
      toolSection?: 'calculator' | 'converter' | 'mental' | 'quiz';
      isTrades?: boolean;
      label: string;
      icon: React.ReactNode;
      count?: number;
      sub?: boolean;
    }>;
  }> = [
    {
      title: nav.mainSpaces,
      items: [
        {
          key: 'home',
          id: 'home',
          label: nav.home,
          icon: <Home className="w-4 h-4" />,
        },
        {
          key: 'chat',
          id: 'chat',
          label: nav.chat,
          icon: <MessageSquare className="w-4 h-4" />,
        },
        {
          key: 'translate',
          id: 'translate',
          label: nav.translate,
          icon: <Languages className="w-4 h-4" />,
        },
        {
          key: 'learn',
          id: 'learn',
          label: nav.learn,
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          key: 'culture',
          id: 'culture',
          label: nav.culture,
          icon: <Sparkles className="w-4 h-4" />,
        },
        {
          key: 'open_letter',
          id: 'open_letter',
          label: nav.open_letter,
          icon: <Feather className="w-4 h-4" />,
        },
      ],
    },
    {
      title:
        uiLanguage === 'ff'
          ? 'Ganndal, Teddungal & Kuutorɗe'
          : uiLanguage === 'en'
          ? 'Knowledge, Tribute & Tools'
          : uiLanguage === 'ar'
          ? 'المعرفة والتكريم والأدوات'
          : uiLanguage === 'zh'
          ? '百科、致敬与工具'
          : uiLanguage === 'ru'
          ? 'Знания, честь и инструменты'
          : 'Savoirs, Hommage & Outils',
      items: [
        {
          key: 'encyclopedia',
          id: 'encyclopedia',
          label: nav.encyclopedia,
          icon: <Globe className="w-4 h-4" />,
        },
        {
          key: 'trades',
          id: 'learn',
          isTrades: true,
          label:
            uiLanguage === 'ff'
              ? 'Golle & Ñeeñal Aduna'
              : uiLanguage === 'en'
              ? 'Trades & Crafts'
              : 'Métiers & Savoir-faire',
          icon: <Briefcase className="w-4 h-4" />,
        },
        {
          key: 'museum',
          id: 'museum',
          label:
            uiLanguage === 'ff'
              ? 'Teddungal · Papa Malick Dieng'
              : uiLanguage === 'en'
              ? 'Tribute · Papa Malick Dieng'
              : 'Hommage · Papa Malick Dieng',
          icon: <Frame className="w-4 h-4" />,
        },
        {
          key: 'tools-quiz',
          id: 'tools',
          toolSection: 'quiz',
          label:
            uiLanguage === 'ff'
              ? 'Ƴeewndo Alaa Keeri ∞'
              : uiLanguage === 'en'
              ? 'Infinite Quizzes ∞'
              : 'Quiz Infinis ∞',
          icon: <Sparkles className="w-4 h-4" />,
        },
        {
          key: 'tools-mental',
          id: 'tools',
          toolSection: 'mental',
          label:
            uiLanguage === 'ff'
              ? 'Hiisa Hakkille'
              : uiLanguage === 'en'
              ? 'Mental Math'
              : 'Calcul Mental',
          icon: <Brain className="w-4 h-4" />,
        },
        {
          key: 'tools-calc',
          id: 'tools',
          toolSection: 'calculator',
          label:
            uiLanguage === 'ff'
              ? 'Keesu & Kaalis (195 Leyɗeele)'
              : uiLanguage === 'en'
              ? 'Cash Register (195 Countries)'
              : 'Caisse & Monnaie (195 Pays)',
          icon: <Coins className="w-4 h-4" />,
        },
        {
          key: 'tools-converter',
          id: 'tools',
          toolSection: 'converter',
          label:
            uiLanguage === 'ff'
              ? 'Wayloore Kaalis (Winndande & Daande)'
              : uiLanguage === 'en'
              ? 'Written & Voice Converter'
              : 'Convertisseur écrit & vocal',
          icon: <ArrowRightLeft className="w-4 h-4" />,
        },
      ],
    },
    {
      title: nav.comfortAccount,
      items: [
        {
          key: 'vision',
          id: 'vision',
          label: nav.vision,
          icon: <Camera className="w-4 h-4" />,
        },
        {
          key: 'accessibility',
          id: 'accessibility',
          label: nav.accessibility,
          icon: <Hand className="w-4 h-4" />,
        },
      ],
    },
  ];

  const { openCreatorPinModal } = useAccessControl();
  const handleSecretLogoTap = useSecretFiveTap(openCreatorPinModal);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0D3B2E] dark:bg-[#0B1F17] border-r border-[#B8923A]/20 dark:border-[#D4B059]/22 text-[#FAF7F0] w-72 select-none transition-colors">
      {/* Brand header — clickable to return to Home (+ invisible 5-rapid-tap Creator PIN trigger) */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#FAF7F0]/10">
        <button
          type="button"
          onClick={() => {
            handleSecretLogoTap();
            onSelectTab('home');
            onCloseMobile();
          }}
          className="flex items-center gap-3 min-w-0 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B059] rounded-xl"
        >
          <PulaarLogo size={36} className="shrink-0" />
          <div className="min-w-0">
            <div className="font-display font-semibold text-base tracking-wide text-[#FAF7F0] group-hover:text-[#D4B059] transition-colors whitespace-nowrap">
              {t.appTitle}
            </div>
            <div className="text-[11px] text-[#D4B059]/90 truncate">
              Pulaar · Pular · Fulfulde
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fermer le menu"
          className={`${
            hiddenDesktop ? '' : 'lg:hidden'
          } p-2 rounded-lg text-[#FAF7F0]/80 hover:text-[#FAF7F0] hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary New Chat action */}
      <div className="px-4 pt-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewConversation();
            onSelectTab('chat');
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4B059] text-[#0D3B2E] font-semibold text-sm hover:bg-[#DFBE6B] transition-colors min-h-[44px] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newChat}</span>
        </button>
      </div>

      {/* Scrollable Navigation + Favorites + Conversation History */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {/* Grouped Workspace Navigation */}
        <nav className="space-y-4" aria-label="Navigation principale">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-medium text-[#FAF7F0]/50">
                {group.title}
              </div>
              {group.items.map((item) => {
                const isActive = item.isTrades
                  ? false
                  : item.toolSection
                  ? activeTab === 'tools' && activeToolSection === item.toolSection
                  : activeTab === item.id;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      if (item.isTrades && onSelectTrades) {
                        onSelectTrades();
                      } else if (item.toolSection && onSelectToolSection) {
                        onSelectToolSection(item.toolSection);
                      } else {
                        onSelectTab(item.id);
                      }
                      onCloseMobile();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-xl transition-colors whitespace-nowrap ${
                      item.sub
                        ? 'pl-8 pr-3 py-2 text-xs min-h-[40px]'
                        : 'px-3 py-2.5 text-sm min-h-[44px]'
                    } ${
                      isActive
                        ? 'bg-[#FAF7F0]/14 text-[#FAF7F0] font-semibold ring-1 ring-[#D4B059]/40'
                        : 'text-[#FAF7F0]/85 hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] font-medium'
                    }`}
                  >
                    <span
                      className={
                        isActive ? 'text-[#D4B059]' : 'text-[#D4B059]/70'
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="truncate flex-1 text-left">{item.label}</span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className="text-[11px] font-mono tabular-nums text-[#D4B059]">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Quick-access Favorites & History divider */}
        <div className="border-t border-[#FAF7F0]/10 pt-4 px-1 space-y-5">
        {/* Quick-access Favorites section */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
              <Star className="w-3.5 h-3.5 text-[#FDE047] fill-[#FDE047]" />
              <span>{t.navFavorites}</span>
              {favorites.length > 0 && (
                <span className="text-[11px] font-medium text-white/60 tabular-nums">
                  ({favorites.length})
                </span>
              )}
            </div>
            {favorites.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFocusedFavoriteId(null);
                  onSelectTab('favorites');
                  onCloseMobile();
                }}
                className="text-[11px] font-semibold text-[#FDE047] hover:underline"
              >
                {t.favViewAll}
              </button>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-white/55 px-1 leading-relaxed">{t.favSidebarEmpty}</p>
          ) : (
            <ul className="space-y-1">
              {favorites.slice(0, 5).map((fav) => (
                <li
                  key={fav.id}
                  className="group flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 text-white/85 hover:bg-white/10 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setFocusedFavoriteId(fav.id);
                      onSelectTab('favorites');
                      onCloseMobile();
                    }}
                    className="flex-1 text-left min-w-0 py-0.5"
                  >
                    <div className="text-xs font-medium truncate">
                      {fav.titlePulaar || fav.pulaarText}
                    </div>
                    <div className="text-[11px] text-white/60 truncate">
                      {fav.type === 'corpus' ? t.favFilterCorpus : t.favFilterCulture} ·{' '}
                      {fav.secondaryText}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFavorite(fav.id)}
                    aria-label={t.favRemoveAria}
                    title={t.favRemoveAria}
                    className="opacity-70 lg:opacity-0 lg:group-hover:opacity-100 p-1.5 rounded-lg text-white/65 hover:text-[#FDE047] hover:bg-white/10 transition-opacity shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Conversation History */}
        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-white/70 mb-3 px-1">
            <div className="flex items-center gap-2">
              <History className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>{t.historyTitle}</span>
            </div>
          </div>

          {exportFeedback && (
            <div
              role="status"
              className={`mb-2.5 rounded-xl px-2.5 py-2 text-[11px] font-medium flex items-center gap-1.5 ${
                exportFeedback.type === 'success'
                  ? 'bg-[#D4AF37]/20 text-[#FDE047] border border-[#D4AF37]/35'
                  : 'bg-red-500/20 text-red-100 border border-red-300/30'
              }`}
            >
              {exportFeedback.type === 'success' && <Check className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">{exportFeedback.message}</span>
            </div>
          )}

        {conversations.length === 0 ? (
          <p className="text-xs text-white/55 px-1">{t.noHistory}</p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const isSelected = conv.id === activeConversationId && activeTab === 'chat';
              const isMenuOpen = openConvMenu?.convId === conv.id;
              const variantObj = PULAAR_VARIANTS.find((v) => v.id === conv.variantId);
              return (
                <li
                  key={conv.id}
                  className={`group flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 transition-colors ${
                    isSelected || isMenuOpen
                      ? 'bg-white/15 text-white'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onSelectTab('chat');
                      onCloseMobile();
                    }}
                    className="flex-1 text-left min-w-0 py-0.5"
                  >
                    <div className="text-xs font-medium truncate">{conv.title}</div>
                    <div className="text-[11px] text-white/60 truncate">
                      {variantObj ? (uiLanguage === 'ff' ? variantObj.nameFf : variantObj.nameFr) : ''}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleToggleConvMenu(e, conv.id)}
                    aria-label={t.convMenuAria}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    title={t.convMenuAria}
                    className={`p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/15 transition-opacity shrink-0 min-h-[32px] min-w-[32px] flex items-center justify-center ${
                      isMenuOpen
                        ? 'opacity-100 bg-white/15 text-white'
                        : isSelected
                        ? 'opacity-90 hover:opacity-100'
                        : 'opacity-80 lg:opacity-60 lg:group-hover:opacity-100 focus-visible:opacity-100'
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        </div>
        </div>
      </div>

      {/* User Settings & Voice FAQ section in Sidebar footer */}
      <div className="px-3.5 py-3 border-t border-[#FAF7F0]/10 shrink-0 bg-[#0A2E24]/70 dark:bg-[#102A20]/90 space-y-2">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-[#FAF7F0]/8 hover:bg-[#FAF7F0]/14 border border-[#FAF7F0]/10 text-left transition-colors min-h-[44px]"
        >
          <div className="w-8 h-8 rounded-lg bg-[#D4B059]/18 text-[#D4B059] flex items-center justify-center shrink-0">
            <Settings className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#FAF7F0]">
              {nav.settings}
            </div>
            <div className="text-[11px] text-[#FAF7F0]/70 truncate">
              {`${nav.voiceLabel} : ${
                uiLanguage === 'ff'
                  ? activeVoicePreset.labelFf
                  : activeVoicePreset.labelFr
              }`}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setVoiceFaqOpen(true);
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-transparent hover:bg-[#FAF7F0]/10 border border-[#FAF7F0]/10 text-left transition-colors min-h-[44px]"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FAF7F0]/10 text-[#D4B059] flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#FAF7F0] flex items-center gap-1.5">
              <span>{nav.voiceFaq}</span>
              <HelpCircle className="w-3.5 h-3.5 text-[#D4B059] shrink-0" />
            </div>
            <div className="text-[11px] text-[#FAF7F0]/65 truncate">
              {nav.voiceFaqHint}
            </div>
          </div>
        </button>

        <div className="pt-2 border-t border-[#FAF7F0]/10 text-center space-y-1.5">
          <p className="text-[11px] leading-snug text-[#FAF7F0]/65">
            {uiLanguage === 'ff'
              ? 'Tagi ɗum ko '
              : uiLanguage === 'en'
              ? 'Created by '
              : uiLanguage === 'ar'
              ? 'من إنشاء '
              : uiLanguage === 'zh'
              ? '创建者：'
              : uiLanguage === 'ru'
              ? 'Создано '
              : 'Créé par '}
            <span className="font-semibold text-[#E5C675]">
              Aissata yaya haajii Konte
            </span>
          </p>
          <div className="flex items-center justify-center flex-wrap gap-x-2.5 gap-y-1 text-[10px] text-[#FAF7F0]/60">
            <a
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E5C675] underline decoration-[#FAF7F0]/25 transition-colors"
            >
              {uiLanguage === 'ff'
                ? 'Suturo'
                : uiLanguage === 'en'
                ? 'Privacy'
                : 'Confidentialité'}
            </a>
            <span aria-hidden="true" className="opacity-40">·</span>
            <a
              href="/delete-account"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E5C675] underline decoration-[#FAF7F0]/25 transition-colors"
            >
              {uiLanguage === 'ff'
                ? 'Momtude konte'
                : uiLanguage === 'en'
                ? 'Delete account'
                : 'Suppression du compte'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      {!hiddenDesktop && (
        <aside className="hidden lg:flex lg:shrink-0 h-full">{sidebarContent}</aside>
      )}

      {/* Mobile & collapsed-desktop drawer overlay */}
      {mobileOpen && (
        <div className={`fixed inset-0 z-50 flex ${hiddenDesktop ? '' : 'lg:hidden'}`}>
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Floating per-conversation context menu (TXT export, PDF export, Delete) */}
      {openConvMenu && activeMenuConversation && (
        <div
          ref={convMenuRef}
          role="menu"
          aria-label={t.convMenuAria}
          style={{ top: openConvMenu.top, left: openConvMenu.left }}
          className="fixed z-[60] w-56 rounded-xl bg-white dark:bg-[#10201B] text-[#0F1F1A] dark:text-[#E6F2EC] border border-[#D4E3DC] dark:border-[#223B32] shadow-xl p-1.5 space-y-0.5"
        >
          <button
            type="button"
            role="menuitem"
            disabled={
              activeMenuConversation.messages.length === 0 ||
              exportingPdfId === activeMenuConversation.id
            }
            onClick={() => void handleExportPdf(activeMenuConversation)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#0F1F1A] dark:text-[#E6F2EC] hover:bg-[#FEF3C7]/60 dark:hover:bg-[#D4AF37]/20 hover:text-[#78350F] dark:hover:text-[#FDE047] disabled:opacity-45 disabled:hover:bg-transparent transition-colors min-h-[38px] text-left"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              {exportingPdfId === activeMenuConversation.id ? (
                <Loader2 className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] animate-spin shrink-0" />
              ) : (
                <FileDown className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] shrink-0" />
              )}
              <span className="truncate">
                {exportingPdfId === activeMenuConversation.id
                  ? t.exportPdfGenerating
                  : t.exportPdfLabel}
              </span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#FEF3C7] dark:bg-[#D4AF37]/25 text-[#92400E] dark:text-[#FDE047] shrink-0">
              PDF
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={activeMenuConversation.messages.length === 0}
            onClick={() => handleExportText(activeMenuConversation)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#0F1F1A] dark:text-[#E6F2EC] hover:bg-[#EEF4F1] dark:hover:bg-[#172B24] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] disabled:opacity-45 disabled:hover:bg-transparent transition-colors min-h-[38px] text-left"
          >
            <FileText className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />
            <span className="truncate">{t.exportTxtLabel}</span>
          </button>

          {activeMenuConversation.messages.length === 0 && (
            <div className="px-3 py-1 text-[11px] text-[#64748B] dark:text-[#9AB2A7]">
              {t.exportEmptyHint}
            </div>
          )}

          <div className="my-1 border-t border-[#E2EBE6] dark:border-[#223B32]" role="separator" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const idToDelete = activeMenuConversation.id;
              setOpenConvMenu(null);
              onDeleteConversation(idToDelete);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors min-h-[38px] text-left"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>{t.deleteThread}</span>
          </button>
        </div>
      )}

      <VoiceFaqModal
        isOpen={voiceFaqOpen || voiceFaqOpenExternal}
        onClose={() => {
          setVoiceFaqOpen(false);
          onCloseVoiceFaqExternal?.();
        }}
        uiLanguage={uiLanguage}
      />
    </>
  );
};
