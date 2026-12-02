import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Loader2, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  UNIVERSAL_LANGUAGE_OPTIONS,
  createNamedLanguage,
  type UniversalLanguageGroup,
  type UniversalLanguageOption,
} from '../data/universalLanguages';
import { useUniversalLanguage } from '../context/UniversalLanguageContext';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface LanguageSelectorProps {
  value: UILanguage;
  onChange: (lang: UILanguage) => void;
  onSelectFulaniVariant?: (variantId: PulaarVariantId) => void;
  ariaLabel: string;
}

const GROUP_META: { id: UniversalLanguageGroup; labelFr: string; labelFf: string }[] = [
  {
    id: 'fulani',
    labelFr: 'Variantes du Pulaar / Pular / Fulfulde (6)',
    labelFf: 'Calɗi Pulaar / Pular / Fulfulde (6)',
  },
  {
    id: 'african',
    labelFr: 'Langues africaines',
    labelFf: 'Ɗemɗe Afrik',
  },
  {
    id: 'international',
    labelFr: 'Langues internationales',
    labelFf: 'Ɗemɗe winndere',
  },
];

/**
 * Sélecteur universel de langue PULAAR :
 * 6 variantes peules + toutes les grandes langues africaines + langues internationales,
 * avec recherche instantanée et traduction intégrale de l'interface.
 */
export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  onChange,
  onSelectFulaniVariant,
  ariaLabel,
}) => {
  const {
    activeLang: language,
    universalLangCode: languageCode,
    setUniversalLangCode: setLanguageCode,
    isTranslatingScreen: isTranslating,
  } = useUniversalLanguage();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      return;
    }
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const filteredByGroup = useMemo(() => {
    const q = searchQuery
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    const matches = (opt: UniversalLanguageOption): boolean => {
      if (!q) return true;
      const hay = `${opt.nativeName} ${opt.frenchName} ${opt.regionHint} ${opt.shortCode} ${opt.code}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(q);
    };

    return GROUP_META.map((grp) => ({
      ...grp,
      items: UNIVERSAL_LANGUAGE_OPTIONS.filter((opt) => opt.group === grp.id && matches(opt)),
    })).filter((grp) => grp.items.length > 0);
  }, [searchQuery]);

  const handleSelectOption = (opt: UniversalLanguageOption) => {
    setLanguageCode(opt.code);
    // Keep React's base UI language cleanly aligned:
    // - Pulaar variants use native 'ff' base strings + dialect refinement
    // - Other universal languages anchor on 'fr' (or native base for ar/en/ru/zh)
    //   and UniversalLanguageProvider translates every DOM node seamlessly.
    if (opt.group === 'fulani') {
      onChange('ff');
      if (opt.fulaniVariantId && onSelectFulaniVariant) {
        onSelectFulaniVariant(opt.fulaniVariantId);
      }
    } else if (
      opt.code === 'fr' ||
      opt.code === 'en' ||
      opt.code === 'ar' ||
      opt.code === 'ru' ||
      opt.code === 'zh'
    ) {
      onChange(opt.code as UILanguage);
    } else {
      onChange('fr');
    }
    setOpen(false);
  };

  const isFfBase = value === 'ff';

  return (
    <div ref={containerRef} data-no-translate="true" className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#F3EFE6] dark:border-[#244237] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059]"
      >
        {isTranslating ? (
          <Loader2
            className="w-3.5 h-3.5 text-[#D4B059] animate-spin shrink-0"
            aria-hidden="true"
          />
        ) : (
          <Globe
            className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#D4B059] shrink-0"
            aria-hidden="true"
          />
        )}
        <span className="font-mono tracking-wide">{language.shortCode}</span>
        <span className="hidden xl:inline font-normal text-[#56655F] dark:text-[#A9BEB4] max-w-[140px] truncate">
          · {language.nativeName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#56655F] dark:text-[#9EB3A9] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute end-0 top-full mt-2 w-[min(92vw,340px)] rounded-2xl bg-white dark:bg-[#0D211A] border border-[#DFC996]/60 dark:border-[#D4B059]/30 shadow-2xl overflow-hidden z-50"
        >
          {/* Search Bar */}
          <div className="p-2.5 border-b border-[#E7E1D4] dark:border-[#1E3A2F] bg-[#FAF7F0]/70 dark:bg-[#102920]">
            <div className="relative flex items-center">
              <Search
                className="w-3.5 h-3.5 text-[#7A8C85] dark:text-[#9AB2A7] absolute start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isFfBase
                    ? 'Yiylo ɗemngal walla calɗi Pulaar…'
                    : 'Rechercher une langue ou variante…'
                }
                className="w-full ps-8 pe-8 py-2 rounded-xl bg-white dark:bg-[#0B1B15] border border-[#DCE8E2] dark:border-[#244237] text-xs text-[#182420] dark:text-[#FAF5EA] placeholder:text-[#7A8C85] dark:placeholder:text-[#86A094] focus:outline-none focus:ring-2 focus:ring-[#D4B059]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute end-2 p-1 rounded-lg text-[#7A8C85] hover:text-[#0D3B2E] dark:hover:text-[#FAF5EA]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Grouped Scrollable Languages */}
          <div className="max-h-[min(65vh,420px)] overflow-y-auto p-2 space-y-3">
            {filteredByGroup.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#56655F] dark:text-[#9AB2A7]">
                {isFfBase ? 'Alaa ɗemngal tawaa.' : 'Aucune langue trouvée.'}
              </p>
            ) : (
              filteredByGroup.map((grp) => (
                <div key={grp.id} className="space-y-1">
                  <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A7426] dark:text-[#D4B059]">
                    {isFfBase ? grp.labelFf : grp.labelFr}
                  </div>
                  <div className="space-y-0.5">
                    {grp.items.map((opt) => {
                      const isSelected = opt.code === languageCode;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          dir={opt.dir}
                          onClick={() => handleSelectOption(opt)}
                          className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-start transition-colors min-h-[40px] ${
                            isSelected
                              ? 'bg-[#0D3B2E] dark:bg-[#194A39] text-[#FAF7F0] font-semibold ring-1 ring-[#D4B059]/45'
                              : 'text-[#182420] dark:text-[#F3EFE6] hover:bg-[#FAF7F0] dark:hover:bg-[#153026]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                                isSelected
                                  ? 'bg-[#D4B059]/20 text-[#EED285]'
                                  : 'bg-[#F3EDE0] dark:bg-[#152D24] text-[#8C6820] dark:text-[#D4B059]'
                              }`}
                            >
                              {opt.shortCode}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs leading-snug whitespace-normal break-words">{opt.nativeName}</div>
                              <div
                                className={`text-[10px] whitespace-normal break-words ${
                                  isSelected
                                    ? 'text-[#EED285]/80'
                                    : 'text-[#56655F] dark:text-[#8DA79B]'
                                }`}
                              >
                                {opt.frenchName !== opt.nativeName
                                  ? `${opt.frenchName} · ${opt.regionHint}`
                                  : opt.regionHint}
                              </div>
                            </div>
                          </div>
                          {isSelected && (
                            <Check
                              className="w-4 h-4 text-[#EED285] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
          {searchQuery.trim() && (
            <div className="border-t border-border p-2">
              <Button variant="outline" className="h-auto min-h-11 w-full whitespace-normal text-start" onClick={() => handleSelectOption(createNamedLanguage(searchQuery))}>
                <Globe aria-hidden="true" /> {searchQuery.trim()}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
