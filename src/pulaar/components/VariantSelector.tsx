// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React from 'react';
import { ChevronDown, Globe2 } from 'lucide-react';
import { PULAAR_VARIANTS } from '../data/variants';
import { UI_STRINGS } from '../data/i18n';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface VariantSelectorProps {
  value: PulaarVariantId;
  onChange: (id: PulaarVariantId) => void;
  uiLanguage: UILanguage;
  compact?: boolean;
}

export const VariantSelector: React.FC<VariantSelectorProps> = ({
  value,
  onChange,
  uiLanguage,
  compact = false,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const selected = PULAAR_VARIANTS.find((v) => v.id === value) ?? PULAAR_VARIANTS[0];

  return (
    <div className="flex flex-col gap-1">
      <div className="relative inline-flex items-center">
        <Globe2
          className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] absolute left-3 pointer-events-none"
          aria-hidden="true"
        />
        <select
          aria-label={t.variantLabel}
          value={value}
          onChange={(e) => onChange(e.target.value as PulaarVariantId)}
          className={`appearance-none w-full bg-white dark:bg-[#152923] border border-[#064E3B]/20 dark:border-[#2C4D41] text-[#0F1F1A] dark:text-[#E6F2EC] font-medium rounded-xl pl-9 pr-9 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] hover:border-[#064E3B]/40 dark:hover:border-[#34D399]/60 transition-colors cursor-pointer ${
            compact ? 'min-h-[40px] py-1.5 text-xs sm:text-sm' : 'min-h-[44px] py-2 text-sm'
          }`}
        >
          {PULAAR_VARIANTS.map((variant) => (
            <option key={variant.id} value={variant.id} className="bg-white dark:bg-[#10201B]">
              {uiLanguage === 'ff' ? variant.nameFf : variant.nameFr}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-[#475569] dark:text-[#9AB2A7] absolute right-3 pointer-events-none"
          aria-hidden="true"
        />
      </div>
      {!compact && (
        <p className="text-xs text-[#475569] dark:text-[#9AB2A7] px-1">
          <span>{uiLanguage === 'ff' ? selected.regionFf : selected.regionFr}</span>
          <span aria-hidden="true"> · </span>
          <span className="italic text-[#064E3B] dark:text-[#6EE7B7]">{selected.sampleGreeting}</span>
        </p>
      )}
    </div>
  );
};
