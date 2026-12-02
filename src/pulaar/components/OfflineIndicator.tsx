import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { UI_STRINGS } from '../data/i18n';
import type { UILanguage } from '../types/pulaar';

interface OfflineIndicatorProps {
  uiLanguage: UILanguage;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ uiLanguage }) => {
  const isOnline = useOnlineStatus();
  const t = UI_STRINGS[uiLanguage];

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 inline-flex items-center gap-2 rounded-xl bg-[#78350F] dark:bg-[#451A03] text-[#FEF3C7] border border-[#D4AF37]/40 dark:border-[#D4AF37]/50 px-3.5 py-2 text-xs font-semibold shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[#FDE047] shrink-0" aria-hidden="true" />
      <span>{t.pwaOfflineNotice}</span>
    </div>
  );
};
