import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Globe2, Loader2, Volume2 } from 'lucide-react';
import { WORLD_LANGUAGES } from '../data/worldLanguages';
import { speakAloud } from '../lib/speakAloud';

type Variant = { id: string; text: string; plural: string; wordByWord: string; phonetic: string; uncertain: boolean };
type VariantsResult = { sourceLanguage: string; meaning: string; variants: Variant[] };
type WorldResult = { language: string; script: string; text: string; transliteration: string; pulaar: string; comparison: string };

const DIALECTS: Record<string, { name: string; region: string }> = {
  fuuta_tooro: { name: 'Pulaar du Fuuta Tooro', region: 'Sénégal / Mauritanie' },
  fuuta_jaloo: { name: 'Pular du Fuuta Jaloo', region: 'Guinée' },
  maasina: { name: 'Fulfulde du Maasina', region: 'Mali' },
  liptaako: { name: 'Fulfulde du Liptaako / Gourma', region: 'Burkina Faso / Niger' },
  adamawa: { name: "Fulfulde de l'Adamawa", region: 'Nord-Cameroun / Nigeria' },
};
const ORDER = Object.keys(DIALECTS);

async function post<T>(body: object): Promise<T> {
  const res = await fetch('/api/translate-all', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur');
  return data as T;
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(text); setOk(true); window.setTimeout(() => setOk(false), 1500); }}
      className="min-h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border border-[#D4B059]/50 text-[#7A5A1C] dark:text-[#F7DF9E] hover:bg-[#D4B059]/10"
    >
      {ok ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {ok ? 'Copié' : "Copier l'écrit"}
    </button>
  );
}

type SpeakOpts = { pulaar?: boolean; dialect?: string; languageName?: string };
function ListenBtn({ text, opts, slow, onSpoken }: { text: string; opts: SpeakOpts; slow: boolean; onSpoken: (playing: boolean) => void }) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const play = async () => {
    setState('loading');
    try {
      const a = await speakAloud(text, { ...opts, slow });
      setState('playing'); onSpoken(true);
      a.onended = a.onpause = () => { setState('idle'); onSpoken(false); };
    } catch { setState('error'); }
  };
  return (
    <button
      type="button"
      onClick={play}
      disabled={state === 'loading'}
      className="min-h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold bg-[#0F392C] text-[#F7DF9E] border border-[#D4B059]/40 disabled:opacity-70"
    >
      {state === 'loading' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : state === 'playing' ? (
        <span aria-hidden="true" className="flex items-end gap-0.5 h-3.5">
          {[0, 1, 2].map((i) => <span key={i} className="w-0.5 bg-current animate-pulse" style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 120}ms` }} />)}
        </span>
      ) : <Volume2 className="w-3.5 h-3.5" />}
      {state === 'playing' ? 'Lecture…' : state === 'error' ? 'Réessayer' : 'Écouter'}
    </button>
  );
}

export function AllVariantsCard({ text }: { text: string }) {
  const [data, setData] = useState<VariantsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [spoken, setSpoken] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [slow, setSlow] = useState(false);

  const [query, setQuery] = useState('');
  const [lang, setLang] = useState('');
  const [world, setWorld] = useState<WorldResult | null>(null);
  const [worldLoading, setWorldLoading] = useState(false);
  const [worldError, setWorldError] = useState('');

  useEffect(() => {
    const t = text.trim();
    setData(null); setWorld(null); setError(''); setSpoken('');
    if (!t) return;
    let alive = true;
    setLoading(true);
    post<VariantsResult>({ text: t })
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [text]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? WORLD_LANGUAGES.filter((l) => l.toLowerCase().includes(q)) : WORLD_LANGUAGES;
    return q && !list.some((l) => l.toLowerCase() === q) ? [...list, query.trim()] : list;
  }, [query]);

  const translateWorld = async (l: string) => {
    setLang(l); setWorld(null); setWorldError(''); setWorldLoading(true);
    try { setWorld(await post<WorldResult>({ text: text.trim(), targetLanguage: l })); }
    catch (e) { setWorldError((e as Error).message); }
    finally { setWorldLoading(false); }
  };

  if (!text.trim()) return null;
  const sorted = data ? [...data.variants].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)) : [];

  return (
    <section aria-label="Toutes les variantes Pulaar / Fulfulde" className="fiche space-y-4 text-start">
      <header className="space-y-1">
        <h3 className="font-display text-xl font-bold text-[#7A5A1C] dark:text-[#F4DA8E]">Toutes les variantes Pulaar / Fulfulde</h3>
        <p className="pulaar-glyph text-sm text-muted-foreground">« {text.trim()} »{data?.meaning ? ` — ${data.meaning}` : ''}</p>
      </header>
      <div role="group" aria-label="Vitesse de la voix" className="inline-flex rounded-full border border-[#D4B059]/50 p-0.5">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" aria-pressed={slow === v} onClick={() => setSlow(v)}
            className={`min-h-8 px-3 rounded-full text-xs font-semibold ${slow === v ? 'bg-[#D4B059] text-[#06261C]' : ''}`}>
            {v ? 'Lent' : 'Normal'}
          </button>
        ))}
      </div>

      {loading && <p className="flex items-center gap-2 text-sm"><Loader2 className="w-4 h-4 animate-spin" /> Écriture dans les 5 dialectes…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-3">
        {sorted.map((v) => {
          const d = DIALECTS[v.id] ?? { name: v.id, region: '' };
          return (
            <article key={v.id} className="rounded-2xl border border-[#D4B059]/40 p-3.5 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{d.name} <span className="normal-case font-normal">· {d.region}</span></p>
              <p className="pulaar-term pulaar-glyph text-2xl leading-snug" lang="ff">{v.text}</p>
              {v.plural && v.plural !== v.text && (
                <p className="pulaar-glyph text-base" lang="ff"><span className="text-xs text-muted-foreground">Pluriel / politesse : </span>{v.plural}</p>
              )}
              <div className="fiche-rule" />
              {v.wordByWord && <p className="pulaar-glyph text-sm"><span className="font-semibold">Mot à mot : </span>{v.wordByWord}</p>}
              {v.phonetic && <p className="text-sm"><span className="font-semibold">Phonétique : </span><span className="italic">{v.phonetic}</span></p>}
              {v.uncertain && <p className="fiche-note text-xs">Forme à confirmer auprès d'un locuteur de ce dialecte.</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                <CopyBtn text={v.text} />
                <ListenBtn text={v.text} slow={slow} opts={{ pulaar: true, dialect: `${d.name} (${d.region})` }} onSpoken={(p) => { setSpeaking(p); if (p) setSpoken(`${d.name} : ${v.text} (${v.phonetic})`); }} />
              </div>
            </article>
          );
        })}
      </div>
      {spoken && (
        <p role="status" aria-live="polite" className="rounded-xl bg-[#0F392C] text-[#FAF5EA] px-3 py-2 text-sm pulaar-glyph">
          {speaking && <span aria-hidden="true" className="inline-block w-2 h-2 rounded-full bg-[#F4DA8E] animate-ping me-2" />}
          Transcription écrite : {spoken}
        </p>
      )}

      <div className="space-y-2 pt-2 border-t border-[#D4B059]/30">
        <h4 className="font-display text-lg font-bold flex items-center gap-2 text-[#7A5A1C] dark:text-[#F4DA8E]"><Globe2 className="w-5 h-5" /> Traduire dans toutes les langues du monde</h4>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Chercher une langue..."
          aria-label="Chercher une langue"
          className="w-full min-h-11 rounded-xl border border-[#D4B059]/50 bg-background px-3 text-sm focus:outline-hidden focus:border-[#D4B059]"
        />
        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto" role="listbox" aria-label="Langues">
          {filtered.map((l) => (
            <button
              key={l}
              type="button"
              role="option"
              aria-selected={lang === l}
              onClick={() => translateWorld(l)}
              className={`min-h-8 px-2.5 rounded-full text-xs border ${lang === l ? 'bg-[#D4B059] text-[#06261C] border-[#D4B059]' : 'border-[#D4B059]/40 hover:border-[#D4B059]'}`}
            >
              {l}
            </button>
          ))}
        </div>
        {worldLoading && <p className="flex items-center gap-2 text-sm"><Loader2 className="w-4 h-4 animate-spin" /> Traduction en {lang}…</p>}
        {worldError && <p className="text-sm text-destructive">{worldError}</p>}
        {world && (
          <article className="rounded-2xl border border-[#D4B059]/40 p-3.5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{world.language}{world.script ? ` · écriture ${world.script}` : ''}</p>
            <p className="text-2xl leading-snug" dir="auto">{world.text}</p>
            {world.transliteration && world.transliteration !== world.text && (
              <p className="text-sm"><span className="font-semibold">Translittération : </span><span className="italic">{world.transliteration}</span></p>
            )}
            <div className="fiche-rule" />
            {world.pulaar && <p className="pulaar-glyph text-base" lang="ff"><span className="font-semibold">En Pulaar : </span><span className="pulaar-term">{world.pulaar}</span></p>}
            {world.comparison && <p className="fiche-note text-sm">{world.comparison}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              <CopyBtn text={world.text} />
              <ListenBtn text={world.text} slow={slow} opts={{ languageName: world.language }} onSpoken={(p) => { setSpeaking(p); if (p) setSpoken(`${world.language} : ${world.text}${world.transliteration ? ` (${world.transliteration})` : ''}`); }} />
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
