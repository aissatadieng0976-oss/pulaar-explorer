import { useState } from 'react';
import { Loader2, Pause, Play, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { translateTextsForLanguage } from '../lib/universalTranslator';
import { getUniversalLanguageByCode, getUniversalCodeForLegacyUiLang } from '../data/universalLanguages';
import { useWebSpeechTts } from '../hooks/useWebSpeechTts';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

export function PulaarDescriptionReader({ text, uiLanguage, variantId = 'fuuta_tooro' }: { text: string; uiLanguage: UILanguage; variantId?: PulaarVariantId }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pulaar, setPulaar] = useState('');
  const tts = useWebSpeechTts({ uiLanguage, onError: setError });
  const playing = tts.speakingMessageId !== null;
  const read = async () => {
    if (playing) { tts.togglePause(); return; }
    setBusy(true); setError('');
    try {
      const lang = getUniversalLanguageByCode(getUniversalCodeForLegacyUiLang('ff', variantId));
      const translated = await translateTextsForLanguage([text.slice(0, 6000)], lang);
      const output = translated[0];
      if (!output || output === text) throw new Error('Traduction Pulaar momentanément indisponible.');
      setPulaar(output);
      tts.speakMessage({ messageId: 'pulaar-description', text: output, language: 'ff', variantId, skipAutoTranslate: true });
    } catch (e) { setError(e instanceof Error ? e.message : 'Lecture indisponible.'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" disabled={busy} onClick={() => void read()}>
        {busy ? <Loader2 className="animate-spin" /> : playing ? (tts.isPaused ? <Play /> : <Pause />) : <Volume2 />}
        {busy ? 'Préparation…' : playing ? (tts.isPaused ? 'Reprendre' : 'Pause') : 'Écouter en Pulaar'}
      </Button>
      {playing && <Button variant="outline" onClick={tts.stop}><Square />Arrêter</Button>}
    </div>
    {pulaar && <p data-no-translate="true" lang="ff" className="pulaar-glyph text-base leading-relaxed">{pulaar}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}