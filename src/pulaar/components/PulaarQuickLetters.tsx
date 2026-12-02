import React from 'react';

const LETTERS = ['ɓ', 'ɗ', 'ƴ', 'ŋ', 'ñ', 'Ɓ', 'Ɗ', 'Ƴ', 'Ŋ', 'Ñ'];

type Field = HTMLInputElement | HTMLTextAreaElement;

/** Inserts a Pulaar letter at the caret of a React-controlled input/textarea. */
function insertAtCaret(el: Field, ch: string) {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const next = el.value.slice(0, start) + ch + el.value.slice(end);
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(el, next);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.focus();
  requestAnimationFrame(() => el.setSelectionRange(start + ch.length, start + ch.length));
}

interface Props {
  targetRef: React.RefObject<Field | null>;
  tone?: 'dark' | 'auto';
  className?: string;
}

export const PulaarQuickLetters: React.FC<Props> = ({ targetRef, tone = 'auto', className = '' }) => {
  const [upper, setUpper] = React.useState(false);
  const letters = upper ? LETTERS.slice(5) : LETTERS.slice(0, 5);
  const base =
    tone === 'dark'
      ? 'bg-[#0F392C]/85 border-[#D4B059]/40 text-[#F4DA8E] hover:bg-[#164D3C]'
      : 'bg-[#FAF5EA] dark:bg-[#0F392C]/85 border-[#DFC996] dark:border-[#D4B059]/40 text-[#0D3B2E] dark:text-[#F4DA8E] hover:bg-[#F1E6CC] dark:hover:bg-[#164D3C]';
  return (
    <div
      role="toolbar"
      aria-label="Lettres spéciales pulaar"
      className={`flex items-center justify-center gap-1.5 ${className}`}
    >
      {letters.map((ch) => (
        <button
          key={ch}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => targetRef.current && insertAtCaret(targetRef.current, ch)}
          aria-label={`Insérer ${ch}`}
          className={`pulaar-glyph min-w-10 h-10 px-2 rounded-xl border text-lg leading-none transition-colors ${base}`}
        >
          {ch}
        </button>
      ))}
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setUpper((u) => !u)}
        aria-pressed={upper}
        aria-label="Majuscules"
        className={`h-10 px-2.5 rounded-xl border text-xs font-semibold tracking-wide ${base}`}
      >
        {upper ? 'abc' : 'ABC'}
      </button>
    </div>
  );
};
