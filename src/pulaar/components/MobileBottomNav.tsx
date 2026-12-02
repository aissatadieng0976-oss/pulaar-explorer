import React from 'react';
import {
  BookOpen,
  GraduationCap,
  Home,
  Languages,
  MessageSquare,
} from 'lucide-react';
import { CORE_NAV_LABELS } from '../data/languages';
import type { ActiveTab, UILanguage } from '../types/pulaar';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  uiLanguage: UILanguage;
  onSelectTab: (tab: ActiveTab) => void;
}

type PillarKey = 'home' | 'chat' | 'translate' | 'learn' | 'culture';

function getActivePillar(tab: ActiveTab): PillarKey {
  if (tab === 'home') return 'home';
  if (tab === 'chat') return 'chat';
  if (tab === 'translate' || tab === 'converter') return 'translate';
  if (tab === 'learn') return 'learn';
  if (
    tab === 'culture' ||
    tab === 'corpus' ||
    tab === 'favorites' ||
    tab === 'open_letter'
  ) {
    return 'culture';
  }
  return 'home';
}

/**
 * Barre de navigation mobile signature Maison PULAAR (Vert profond & Or lumineux).
 * 5 espaces distincts lisibles sans texte coupé, conforme au budget tactile (>= 44px).
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  uiLanguage,
  onSelectTab,
}) => {
  const nav = CORE_NAV_LABELS[uiLanguage];
  const currentPillar = getActivePillar(activeTab);

  const items: Array<{
    pillar: PillarKey;
    targetTab: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      pillar: 'home',
      targetTab: 'home',
      label: nav.home,
      icon: Home,
    },
    {
      pillar: 'chat',
      targetTab: 'chat',
      label: nav.chat,
      icon: MessageSquare,
    },
    {
      pillar: 'translate',
      targetTab: 'translate',
      label: nav.translate,
      icon: Languages,
    },
    {
      pillar: 'learn',
      targetTab: 'learn',
      label: nav.learn,
      icon: GraduationCap,
    },
    {
      pillar: 'culture',
      targetTab: 'culture',
      label: nav.culture,
      icon: BookOpen,
    },
  ];

  return (
    <nav
      aria-label={nav.mainSpaces}
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 min-h-[64px] bg-[#06261C]/98 backdrop-blur-md border-t border-[#D4B059]/45 px-1 py-1.5 shadow-[0_-8px_24px_rgba(3,18,13,0.45)]"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 4px)' }}
    >
      <div className="grid grid-cols-5 h-full max-w-xl mx-auto items-center gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentPillar === item.pillar;
          return (
            <button
              key={item.pillar}
              type="button"
              onClick={() => onSelectTab(item.targetTab)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1.5 px-0.5 min-w-0 rounded-2xl text-[clamp(9.5px,2.75vw,11px)] tracking-[-0.01em] leading-none font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED285] ${
                isActive
                  ? 'bg-gradient-to-b from-[#F3DC96] to-[#C89B3E] text-[#06261C] shadow-sm'
                  : 'text-[#FAF5EA]/88 hover:text-[#EED285] active:bg-[#0D3B2E]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="whitespace-nowrap overflow-visible">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
