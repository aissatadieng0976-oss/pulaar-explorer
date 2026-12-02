// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React from 'react';
import {
  Languages,
  Image as ImageIcon,
  BookOpen,
  Database,
  Bookmark,
  ArrowRightLeft,
} from 'lucide-react';
import { CORE_NAV_LABELS } from '../data/languages';
import type { ActiveTab, UILanguage } from '../types/pulaar';

interface PillarSubNavProps {
  activeTab: ActiveTab;
  uiLanguage: UILanguage;
  favoritesCount: number;
  onSelectTab: (tab: ActiveTab) => void;
}

/**
 * Sous-navigation éditoriale discrète (filet Or raffiné) affichée dans les piliers
 * regroupant plusieurs outils :
 *  - Pilier Traduire : Traducteur · Convertisseur · Images en Pulaar
 *  - Pilier Patrimoine : Culture · Corpus natif · Favoris
 */
export const PillarSubNav: React.FC<PillarSubNavProps> = ({
  activeTab,
  uiLanguage,
  favoritesCount,
  onSelectTab,
}) => {
  const nav = CORE_NAV_LABELS[uiLanguage];

  const isTranslateGroup =
    activeTab === 'translate' ||
    activeTab === 'converter' ||
    activeTab === 'vision';
  const isPatrimoineGroup =
    activeTab === 'culture' ||
    activeTab === 'corpus' ||
    activeTab === 'favorites';

  if (!isTranslateGroup && !isPatrimoineGroup) {
    return null;
  }

  const tabs: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = isTranslateGroup
    ? [
        {
          id: 'translate',
          label: nav.translate,
          icon: Languages,
        },
        {
          id: 'converter',
          label: nav.converter,
          icon: ArrowRightLeft,
        },
        {
          id: 'vision',
          label: nav.vision,
          icon: ImageIcon,
        },
      ]
    : [
        {
          id: 'culture',
          label: nav.culture,
          icon: BookOpen,
        },
        {
          id: 'corpus',
          label: nav.corpus,
          icon: Database,
        },
        {
          id: 'favorites',
          label: nav.favorites,
          icon: Bookmark,
          count: favoritesCount > 0 ? favoritesCount : undefined,
        },
      ];

  return (
    <div className="bg-white/75 dark:bg-[#11221C]/75 border-b border-[#E7E1D4] dark:border-[#21362D] px-4 sm:px-6 shrink-0">
      <div
        role="tablist"
        aria-label={isTranslateGroup ? nav.translate : nav.culture}
        className="max-w-5xl mx-auto flex items-center gap-5 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              className={`relative inline-flex items-center gap-2 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                isActive
                  ? 'text-[#0D3B2E] dark:text-[#F3EFE6] font-semibold'
                  : 'text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive
                    ? 'text-[#9A7426] dark:text-[#D4B059]'
                    : 'text-[#56655F] dark:text-[#9EB3A9]'
                }`}
              />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="text-[11px] font-mono tabular-nums text-[#56655F] dark:text-[#9EB3A9]">
                  ({tab.count})
                </span>
              )}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B8923A] dark:bg-[#D4B059]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
