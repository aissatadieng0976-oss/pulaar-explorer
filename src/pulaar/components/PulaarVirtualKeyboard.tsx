import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowBigUp, ChevronDown, ChevronUp, Delete, Keyboard, X } from 'lucide-react';
import type { UILanguage } from '../types/pulaar';

export interface PulaarKeyDef {
  lower: string;
  upper: string;
  hint: string;
  labelFr: string;
  labelFf: string;
}

export const PULAAR_VIRTUAL_KEYS: PulaarKeyDef[] = [
  {
    lower: 'ɓ',
    upper: 'Ɓ',
    hint: 'b’',
    labelFr: 'b implosif (ex. Fulɓe)',
    labelFf: 'b moɗaaɗo (yeru Fulɓe)',
  },
  {
    lower: 'ɗ',
    upper: 'Ɗ',
    hint: 'd’',
    labelFr: 'd implosif (ex. ɗemngal)',
    labelFf: 'd moɗaaɗo (yeru ɗemngal)',
  },
  {
    lower: 'ŋ',
    upper: 'Ŋ',
    hint: 'ng',
    labelFr: 'n vélaire (ex. ŋari)',
    labelFf: 'n daande (yeru ŋari)',
  },
  {
    lower: 'ɲ',
    upper: 'Ɲ',
    hint: 'ny',
    labelFr: 'n palatal (ex. ɲiiwa)',
    labelFf: 'n ɲ (yeru ɲiiwa)',
  },
  {
    lower: 'ñ',
    upper: 'Ñ',
    hint: 'ny',
    labelFr: 'n palatal Fuuta Tooro (ex. ñalli)',
    labelFf: 'n ñ Fuuta Tooro (yeru ñalli)',
  },
  {
    lower: 'ƴ',
    upper: 'Ƴ',
    hint: 'y’',
    labelFr: 'y implosif (ex. ƴiiƴam)',
    labelFf: 'y moɗaaɗo (yeru ƴiiƴam)',
  },
  {
    lower: 'ʔ',
    upper: 'ʔ',
    hint: 'glotte',
    labelFr: 'coup de glotte / hamza (ex. waʔi)',
    labelFf: 'taƴre daande (yeru waʔi)',
  },
  {
    lower: '’',
    upper: '’',
    hint: '’',
    labelFr: 'apostrophe glottale (ex. wa’i)',
    labelFf: 'toɓɓere daande (yeru wa’i)',
  },
];

const PULAAR_LONG_VOWELS: { lower: string; upper: string }[] = [
  { lower: 'aa', upper: 'Aa' },
  { lower: 'ee', upper: 'Ee' },
  { lower: 'ii', upper: 'Ii' },
  { lower: 'oo', upper: 'Oo' },
  { lower: 'uu', upper: 'Uu' },
];

const PULAAR_PRENASALIZED: { lower: string; upper: string }[] = [
  { lower: 'mb', upper: 'Mb' },
  { lower: 'nd', upper: 'Nd' },
  { lower: 'ng', upper: 'Ng' },
  { lower: 'nj', upper: 'Nj' },
];

/**
 * Inserts text at the active cursor/selection position of a textarea or input
 * while restoring focus and caret position cleanly.
 */
export function insertTextAtCursor(
  el: HTMLTextAreaElement | HTMLInputElement | null,
  currentValue: string,
  textToInsert: string,
  onChangeValue: (nextValue: string) => void
): void {
  if (!el) {
    onChangeValue(currentValue + textToInsert);
    return;
  }
  const start = el.selectionStart ?? currentValue.length;
  const end = el.selectionEnd ?? currentValue.length;
  const next = currentValue.slice(0, start) + textToInsert + currentValue.slice(end);
  onChangeValue(next);
  const nextPos = start + textToInsert.length;
  requestAnimationFrame(() => {
    el.focus();
    try {
      el.setSelectionRange(nextPos, nextPos);
    } catch {
      // Ignore if input type does not support selectionRange
    }
  });
}

/**
 * Deletes the selected text or the character immediately before the cursor
 * while keeping focus and caret position intact.
 */
export function backspaceAtCursor(
  el: HTMLTextAreaElement | HTMLInputElement | null,
  currentValue: string,
  onChangeValue: (nextValue: string) => void
): void {
  if (!currentValue) return;
  if (!el) {
    const chars = Array.from(currentValue);
    chars.pop();
    onChangeValue(chars.join(''));
    return;
  }
  const start = el.selectionStart ?? currentValue.length;
  const end = el.selectionEnd ?? currentValue.length;

  let next = currentValue;
  let nextPos = start;

  if (start !== end) {
    next = currentValue.slice(0, start) + currentValue.slice(end);
    nextPos = start;
  } else if (start > 0) {
    const before = Array.from(currentValue.slice(0, start));
    const removed = before.pop() ?? '';
    next = before.join('') + currentValue.slice(end);
    nextPos = start - removed.length;
  } else {
    return;
  }

  onChangeValue(next);
  requestAnimationFrame(() => {
    el.focus();
    try {
      el.setSelectionRange(nextPos, nextPos);
    } catch {
      // Ignore if unsupported
    }
  });
}

interface PulaarVirtualKeyboardProps {
  uiLanguage: UILanguage;
  onInsert: (text: string) => void;
  onBackspace: () => void;
  disabled?: boolean;
  isOpen?: boolean;
  onToggleOpen?: (open: boolean) => void;
  className?: string;
}

export const PulaarVirtualKeyboard: React.FC<PulaarVirtualKeyboardProps> = ({
  uiLanguage,
  onInsert,
  onBackspace,
  disabled = false,
  isOpen: controlledOpen,
  onToggleOpen,
  className = '',
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [shiftActive, setShiftActive] = useState(false);

  const isControlled = typeof controlledOpen === 'boolean';
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onToggleOpen?.(next);
  };

  const preventFocusLoss = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
  };

  const handleKeyTap = (value: string) => {
    if (disabled) return;
    onInsert(value);
  };

  const isFf = uiLanguage === 'ff';

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Quick-access special characters strip + Virtual Keyboard toggle */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-1 overflow-x-auto pb-0.5 flex-1 min-w-0"
          role="group"
          aria-label={isFf ? 'Harfeeje Pulaar keertiiɗe' : 'Caractères spéciaux Pulaar'}
        >
          <button
            type="button"
            disabled={disabled}
            onMouseDown={preventFocusLoss}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={isFf ? 'Tappirde Pulaar' : 'Clavier Pulaar'}
            className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
              open
                ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] border-[#064E3B]/20 dark:border-[#2C4D41] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F]'
            } disabled:opacity-50`}
          >
            <Keyboard className="w-3.5 h-3.5 shrink-0" />
            <span>{isFf ? 'Tappirde Pulaar' : 'Clavier Pulaar'}</span>
            {open ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-85" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 shrink-0 opacity-85" />
            )}
          </button>

          {PULAAR_VIRTUAL_KEYS.slice(0, 7).map((keyDef) => {
            const char = shiftActive ? keyDef.upper : keyDef.lower;
            return (
              <button
                key={keyDef.lower}
                type="button"
                disabled={disabled}
                onMouseDown={preventFocusLoss}
                onClick={() => handleKeyTap(char)}
                title={isFf ? keyDef.labelFf : keyDef.labelFr}
                aria-label={`${char} — ${isFf ? keyDef.labelFf : keyDef.labelFr}`}
                className="min-w-[34px] h-8 px-2 rounded-lg bg-[#F1F6F3] dark:bg-[#152923] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] active:bg-[#064E3B] active:text-white text-[#064E3B] dark:text-[#ECFDF5] text-sm font-bold transition-colors shrink-0 border border-[#D4E3DC]/80 dark:border-[#2C4D41] disabled:opacity-50"
              >
                {char}
              </button>
            );
          })}
        </div>

        {/* Quick Shift button right on the strip when keyboard is collapsed */}
        {!open && (
          <button
            type="button"
            disabled={disabled}
            onMouseDown={preventFocusLoss}
            onClick={() => setShiftActive((prev) => !prev)}
            aria-pressed={shiftActive}
            aria-label={isFf ? 'Harfeeje mawɗe (Maj)' : 'Basculer majuscules / minuscules'}
            title={isFf ? 'Harfeeje mawɗe (Maj)' : 'Majuscules / minuscules'}
            className={`inline-flex items-center justify-center gap-1 px-2 h-8 rounded-lg text-[11px] font-bold transition-colors shrink-0 border ${
              shiftActive
                ? 'bg-[#FEF3C7] dark:bg-[#D4AF37]/25 text-[#78350F] dark:text-[#FDE047] border-[#D4AF37]/60'
                : 'bg-white dark:bg-[#152923] text-[#475569] dark:text-[#B4C8BF] border-[#CBD5E1] dark:border-[#2C4D41] hover:bg-[#F8FAF9] dark:hover:bg-[#1F382F]'
            } disabled:opacity-50`}
          >
            <ArrowBigUp className={`w-3.5 h-3.5 ${shiftActive ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{shiftActive ? 'MAJ' : 'min'}</span>
          </button>
        )}
      </div>

      {/* Expandable Full On-Screen Pulaar Virtual Keyboard */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="pulaar-virtual-keyboard-panel"
            initial={{ opacity: 0, y: 6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 4, height: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              role="region"
              aria-label={isFf ? 'Tappirde Pulaar e yaynirgal' : 'Clavier virtuel Pulaar à l’écran'}
              className="rounded-2xl border border-[#CBDAD2] dark:border-[#223B32] bg-[#F4F8F6] dark:bg-[#0D1A16] p-3 space-y-2.5 shadow-xs"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Keyboard className="w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />
                  <span className="text-xs font-bold text-[#064E3B] dark:text-[#6EE7B7] truncate">
                    {isFf ? 'Tappirde Pulaar · Harfeeje keertiiɗe' : 'Clavier virtuel Pulaar'}
                  </span>
                  <span className="text-[11px] text-[#475569] dark:text-[#9AB2A7] hidden sm:inline">
                    {isFf
                      ? '— Tappu harfeere ngam naatnude nde'
                      : '— Touchez une lettre pour l’insérer au curseur'}
                  </span>
                </div>
                <button
                  type="button"
                  onMouseDown={preventFocusLoss}
                  onClick={() => setOpen(false)}
                  aria-label={isFf ? 'Uddu tappirde' : 'Fermer le clavier virtuel'}
                  className="p-1 rounded-lg text-[#475569] dark:text-[#9AB2A7] hover:text-[#064E3B] dark:hover:text-white hover:bg-white dark:hover:bg-[#172B24] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Row 1: Core Pulaar Special Characters */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {PULAAR_VIRTUAL_KEYS.map((keyDef) => {
                  const char = shiftActive ? keyDef.upper : keyDef.lower;
                  return (
                    <button
                      key={`vk-${keyDef.lower}`}
                      type="button"
                      disabled={disabled}
                      onMouseDown={preventFocusLoss}
                      onClick={() => handleKeyTap(char)}
                      title={isFf ? keyDef.labelFf : keyDef.labelFr}
                      aria-label={`${char} — ${isFf ? keyDef.labelFf : keyDef.labelFr}`}
                      className="flex flex-col items-center justify-center min-h-[46px] px-1.5 py-1 rounded-xl bg-white dark:bg-[#152923] hover:bg-[#ECFDF5] dark:hover:bg-[#1F382F] active:bg-[#064E3B] active:text-white border border-[#D4E3DC] dark:border-[#2C4D41] shadow-[0_1px_0_rgba(6,78,59,0.12)] transition-colors disabled:opacity-50 group"
                    >
                      <span className="text-lg font-bold leading-none text-[#064E3B] dark:text-[#ECFDF5] group-active:text-white">
                        {char}
                      </span>
                      <span className="text-[10px] font-medium text-[#64748B] dark:text-[#9AB2A7] group-active:text-white/80 mt-0.5 leading-none">
                        {keyDef.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Long Vowels & Prenasalized Digraphs */}
              <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                {PULAAR_LONG_VOWELS.map((item) => {
                  const val = shiftActive ? item.upper : item.lower;
                  return (
                    <button
                      key={`vk-vowel-${item.lower}`}
                      type="button"
                      disabled={disabled}
                      onMouseDown={preventFocusLoss}
                      onClick={() => handleKeyTap(val)}
                      title={
                        isFf
                          ? `Masɗe juutɗe (${val})`
                          : `Voyelle longue Pulaar (${val})`
                      }
                      className="min-h-[38px] px-2 rounded-xl bg-white dark:bg-[#152923] hover:bg-[#FEF3C7]/60 dark:hover:bg-[#D4AF37]/20 active:bg-[#D4AF37] active:text-[#052E22] border border-[#E2EBE6] dark:border-[#2C4D41] text-xs sm:text-sm font-semibold text-[#0F1F1A] dark:text-[#E6F2EC] shadow-[0_1px_0_rgba(15,31,26,0.08)] transition-colors disabled:opacity-50"
                    >
                      {val}
                    </button>
                  );
                })}
                {PULAAR_PRENASALIZED.map((item) => {
                  const val = shiftActive ? item.upper : item.lower;
                  return (
                    <button
                      key={`vk-digraph-${item.lower}`}
                      type="button"
                      disabled={disabled}
                      onMouseDown={preventFocusLoss}
                      onClick={() => handleKeyTap(val)}
                      title={
                        isFf
                          ? `Harfeeje jillondirɗe (${val})`
                          : `Consonne prénasalisée (${val})`
                      }
                      className="min-h-[38px] px-2 rounded-xl bg-[#EEF4F1] dark:bg-[#19322A] hover:bg-[#DFECE5] dark:hover:bg-[#224338] active:bg-[#064E3B] active:text-white border border-[#D4E3DC] dark:border-[#2C4D41] text-xs sm:text-sm font-semibold text-[#064E3B] dark:text-[#6EE7B7] transition-colors disabled:opacity-50"
                    >
                      {val}
                    </button>
                  );
                })}
              </div>

              {/* Row 3: Shift, Space, Backspace */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  disabled={disabled}
                  onMouseDown={preventFocusLoss}
                  onClick={() => setShiftActive((prev) => !prev)}
                  aria-pressed={shiftActive}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl text-xs font-bold border transition-colors shrink-0 ${
                    shiftActive
                      ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                      : 'bg-white dark:bg-[#152923] text-[#334155] dark:text-[#E6F2EC] border-[#CBDAD2] dark:border-[#2C4D41] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
                  } disabled:opacity-50`}
                >
                  <ArrowBigUp className={`w-4 h-4 ${shiftActive ? 'fill-current' : ''}`} />
                  <span>{shiftActive ? (isFf ? 'MAWƊE' : 'MAJ') : isFf ? 'Tosɗe' : 'Maj'}</span>
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onMouseDown={preventFocusLoss}
                  onClick={() => handleKeyTap(' ')}
                  className="flex-1 min-h-[40px] rounded-xl bg-white dark:bg-[#152923] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] active:bg-[#DFECE5] border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#475569] dark:text-[#B4C8BF] shadow-[0_1px_0_rgba(15,31,26,0.08)] transition-colors disabled:opacity-50"
                >
                  {isFf ? 'Boowal' : 'Espace'}
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onMouseDown={preventFocusLoss}
                  onClick={onBackspace}
                  aria-label={isFf ? 'Momtu harfeere' : 'Effacer le caractère précédent'}
                  title={isFf ? 'Momtu harfeere' : 'Effacer'}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-white dark:bg-[#152923] hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-300 hover:border-red-200 dark:hover:border-red-800 border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#334155] dark:text-[#E6F2EC] transition-colors shrink-0 disabled:opacity-50"
                >
                  <Delete className="w-4 h-4" />
                  <span className="hidden sm:inline">{isFf ? 'Momtu' : 'Effacer'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
