import { useId, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Pause, Play, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import portrait from '@/assets/aissata-emerald-gold.jpg';
import { founderBiography, founderMorality, founderQuote } from '../data/founderBiography';
import { useWebSpeechTts } from '../hooks/useWebSpeechTts';
import type { UILanguage } from '../types/pulaar';

interface FounderHonourSectionProps {
  uiLanguage: UILanguage;
  expanded?: boolean;
}

export function FounderHonourSection({ uiLanguage, expanded = false }: FounderHonourSectionProps) {
  const id = useId();
  const [language, setLanguage] = useState<'fr' | 'ff'>(uiLanguage === 'ff' ? 'ff' : 'fr');
  const [open, setOpen] = useState(expanded);
  const [error, setError] = useState('');
  const tts = useWebSpeechTts({ uiLanguage, onError: setError });
  const playing = tts.speakingMessageId !== null;
  const isFf = language === 'ff';

  const changeLanguage = (next: 'fr' | 'ff') => {
    tts.stop();
    setError('');
    setLanguage(next);
  };

  return (
    <section className="founder-section" aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-5xl px-4 sm:px-7">
        <div className="mb-7 flex items-center gap-3 founder-gold">
          <BookOpen className="size-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium">La Fondatrice — Biographie d’Aissata Yaya Haajii Konte</p>
        </div>

        <div className="grid items-start gap-7 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-10">
          <figure className="min-w-0">
            <div className="founder-portrait">
              <img src={portrait} alt="Aissata Yaya Haajii Konte, en tenue traditionnelle émeraude et broderies dorées" loading="lazy" width={984} height={1599} />
            </div>
            <figcaption className="mt-3 text-center">
              <p className="founder-signature font-signature text-3xl">Aissata Yaya Haajii Konte</p>
              <p className="founder-gold text-sm">Sadel · Matam · Fuuta Tooro</p>
            </figcaption>
          </figure>

          <div className="min-w-0 space-y-6">
            <h2 id={`${id}-title`} className="font-display founder-gold text-3xl font-semibold leading-tight sm:text-4xl">
              Aissata Yaya Haajii Konte — Fondatrice & Créatrice de Pulaagu
            </h2>
            <blockquote className="founder-quote font-display text-2xl italic leading-relaxed" lang="fr">« {founderQuote} »</blockquote>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Langue de la biographie">
              <Button variant="ghost" className="founder-control" aria-pressed={language === 'fr'} onClick={() => changeLanguage('fr')}>Français</Button>
              <Button variant="ghost" className="founder-control" aria-pressed={language === 'ff'} onClick={() => changeLanguage('ff')}>Pulaar · Fuuta Tooro</Button>
            </div>
            <p lang={language} className="pulaar-glyph text-lg leading-relaxed">{founderBiography[language][0]}</p>
            <Button variant="ghost" className="founder-control w-full sm:w-auto" aria-expanded={open} aria-controls={`${id}-biography`} onClick={() => setOpen(!open)}>
              {open ? <ChevronUp /> : <ChevronDown />}
              {open ? (isFf ? 'Udd biography' : 'Réduire la biographie') : (isFf ? 'Tar biography fof' : 'Lire la biographie complète')}
            </Button>
          </div>
        </div>

        <div id={`${id}-biography`} hidden={!open} className="mt-8 border-t founder-rule pt-7">
          <div className="mx-auto max-w-3xl space-y-5 pulaar-glyph text-lg leading-relaxed" lang={language}>
            {founderBiography[language].slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>

        <div className="mt-9 border-t founder-rule pt-7">
          <div className="mx-auto max-w-3xl founder-morality">
            <h3 className="font-display founder-gold mb-4 text-2xl font-semibold">{isFf ? 'Miijo' : 'Moralité'}</h3>
            <blockquote lang={language} className="pulaar-glyph text-lg leading-relaxed">« {founderMorality[language]} »</blockquote>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="ghost" className="founder-control" onClick={() => {
                setError('');
                if (playing) tts.togglePause();
                else tts.speakMessage({ messageId: `${id}-morality`, text: founderMorality[language], language });
              }}>
                {playing ? (tts.isPaused ? <Play /> : <Pause />) : <Volume2 />}
                {playing ? (tts.isPaused ? 'Reprendre' : 'Pause') : 'Écouter'}
              </Button>
              {playing && <Button variant="ghost" className="founder-control" onClick={tts.stop}><Square />Arrêter</Button>}
            </div>
            {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}