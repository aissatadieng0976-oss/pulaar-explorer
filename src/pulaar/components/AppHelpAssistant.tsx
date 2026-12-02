import { useEffect, useRef, useState } from 'react';
import { HelpCircle, Send, Square, Volume2, X } from 'lucide-react';
import { PAPA_MALICK_DIENG_PROFILE as PMD } from '../data/papaMalickDieng';
import { ALASSANE_KONTE_PROFILE as AK } from './AlassaneKonteCard';
import { speakAloud, stopSpeaking } from '../lib/speakAloud';
import { PulaarQuickLetters } from './PulaarQuickLetters';
import { ORIGINAL_LETTER as EEH } from './OpenLetterEEHWorkspace';

// Texts are read exactly as written by the author — never rewritten.
const READINGS = [
  { key: 'pmd', label: 'Hommage à Papa Malick Dieng', parts: [...PMD.tributeParagraphsFr, PMD.tributeClosingFr] },
  { key: 'ak', label: 'Hommage à Alassane Konte', parts: [AK.quoteFr, AK.testimonialFr] },
  { key: 'eeh', label: 'Lettre EEH', parts: [EEH.title, EEH.subtitle, EEH.humbleLead, ...EEH.sections.flatMap((x) => [x.heading, x.body]), EEH.closing] },
];

type Turn = { role: 'user' | 'assistant'; content: string };

export function AppHelpAssistant() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState<'fr' | 'ff'>('fr');
  const [reading, setReading] = useState<{ key: string; idx: number } | null>(null);

  const readToken = useRef(0);
  const stopReading = () => { readToken.current++; stopSpeaking(); setReading(null); };
  const read = async (key: string) => {
    const r = READINGS.find((x) => x.key === key);
    if (!r) return;
    const token = ++readToken.current;
    const parts = r.parts.filter(Boolean) as string[];
    for (let idx = 0; idx < parts.length; idx++) {
      if (readToken.current !== token) return;
      setReading({ key, idx });
      try {
        const a = await speakAloud(parts[idx] ?? '', { languageName: 'français' });
        await new Promise<void>((done) => { a.onended = () => done(); a.onpause = () => done(); });
      } catch { break; }
    }
    if (readToken.current === token) setReading(null);
  };
  useEffect(() => () => stopSpeaking(), []);
  const current = reading ? READINGS.find((x) => x.key === reading.key) : null;
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [turns]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open, busy]);

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || busy) return;
    const history = turns;
    setTurns([...history, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);
    try {
      const res = await fetch('/api/app-help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q, history, lang }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let text = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        setTurns((t) => [...t.slice(0, -1), { role: 'assistant', content: text }]);
      }
    } catch {
      setTurns((t) => [...t.slice(0, -1), { role: 'assistant', content: 'Le guide est momentanément indisponible. Réessayez.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Guide Pulaagu : questions sur l'application"
          className="fixed z-[60] right-2 bottom-[148px] lg:bottom-6 h-11 w-11 lg:w-auto lg:px-4 justify-center rounded-full inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-br from-[#F3DC96] via-[#D4B059] to-[#B98E34] text-[#06261C] shadow-lg"
        >
          <HelpCircle className="w-5 h-5" /> <span className="hidden lg:inline">Guide</span>
        </button>
      )}
      {open && (
        <div role="dialog" aria-label="Guide Pulaagu" className="fixed z-[60] inset-x-2 bottom-[84px] lg:bottom-6 lg:left-auto lg:right-6 lg:w-[380px] max-h-[70vh] flex flex-col rounded-2xl bg-[#071F17] border border-[#D4B059]/60 shadow-2xl text-[#FAF5EA]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#D4B059]/30">
            <div>
              <p className="font-display text-lg font-bold text-[#F4DA8E] leading-tight">Guide Pulaagu</p>
              <p className="text-[11px] text-[#FAF5EA]/70">{lang === 'ff' ? 'Naamne e jaaɓnirgal, Pulaar e pinal' : "L'application, la langue et la culture"}</p>
            </div>
            <div role="group" aria-label="Langue des réponses" className="ml-auto mr-1 flex rounded-full border border-[#D4B059]/50 p-0.5">
              {(['fr', 'ff'] as const).map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}
                  className={`min-h-8 px-2.5 rounded-full text-xs font-semibold ${lang === l ? 'bg-[#F4DA8E] text-[#06261C]' : 'text-[#F7DF9E]'}`}>
                  {l === 'fr' ? 'FR' : 'Pulaar'}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le guide" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#0F392C]">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm">
            {turns.length === 0 && (
              <p className="text-[#FAF5EA]/75">{lang === 'ff' ? 'Jam waali ! Naamnu kam e jaaɓnirgal ngal, ɗemngal Pulaar walla pinal Fulɓe.' : 'Jam waali ! Posez-moi vos questions sur l’application, la langue pulaar ou la culture peule.'}</p>
            )}
            <div className="space-y-1.5" aria-label="Lecture à voix haute">
              <p className="text-[11px] uppercase tracking-wide text-[#F4DA8E]/80">Écouter</p>
              <div className="flex flex-wrap gap-1.5">
                {READINGS.map((r) => (
                  <button key={r.key} type="button" onClick={() => (reading?.key === r.key ? stopReading() : read(r.key))}
                    className={`min-h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border ${reading?.key === r.key ? 'bg-[#F4DA8E] text-[#06261C] border-[#F4DA8E]' : 'border-[#D4B059]/50 text-[#F7DF9E]'}`}>
                    {reading?.key === r.key ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />} {r.label}
                  </button>
                ))}
              </div>
              {current && reading && (
                <p role="status" aria-live="polite" className="livre-dor rounded-xl border border-[#D4B059]/40 px-3 py-2 text-[13px] leading-relaxed">
                  {current.parts[reading.idx]}
                </p>
              )}
            </div>
            {turns.map((t, i) => (
              <div key={i} className={t.role === 'user' ? 'ml-8 rounded-2xl px-3 py-2 bg-[#F4DA8E] text-[#06261C]' : 'pulaar-glyph whitespace-pre-wrap leading-relaxed'}>
                {t.content || (busy ? '…' : '')}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={ask} className="flex gap-2 p-3 border-t border-[#D4B059]/30">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'ff' ? 'Naamnal maa...' : 'Votre question...'}
              aria-label="Question pour le guide"
              className="pulaar-glyph flex-1 min-w-0 rounded-xl bg-[#0F2A20] border border-[#D4B059]/40 px-3 min-h-11 text-sm placeholder:text-[#FAF5EA]/60 focus:outline-hidden focus:border-[#F4DA8E]"
            />
            <button type="submit" disabled={busy} aria-label="Envoyer la question" className="w-11 h-11 shrink-0 rounded-xl bg-[#D4B059] text-[#06261C] flex items-center justify-center disabled:opacity-50">
              <Send className="w-[18px] h-[18px]" />
            </button>
          </form>
          <div className="px-3 pb-3 -mt-1">
            <PulaarQuickLetters targetRef={inputRef} tone="dark" />
          </div>
        </div>
      )}
    </>
  );
}
