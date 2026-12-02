import { useRef, useState } from 'react';
import { Captions, Download, Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import videoAsset from '@/assets/sadel-fuuta-tooro-narrated.mp4.asset.json';
import downloadAsset from '@/assets/sadel-gold-subtitles.mp4.asset.json';
import posterAsset from '@/assets/sadel-sunset-poster.png.asset.json';
import { sadelDescription, sadelNarration, sadelSceneDescriptions } from '../data/sadel';
import { SadelGlobe } from './SadelGlobe';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { UILanguage } from '../types/pulaar';

const boundaries = [0, 8.4, 19.3, 28.7];
export function SadelCinematic({ uiLanguage, globe = false }: { uiLanguage: UILanguage; globe?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [playing,setPlaying]=useState(false);
  const [muted,setMuted]=useState(true);
  const [captions,setCaptions]=useState(true);
  const [current,setCurrent]=useState(0);
  const [rate,setRate]=useState('1');
  const [error,setError]=useState('');
  const paragraph = boundaries.reduce((index,time,i)=>current>=time?i:index,0);
  const toggle = async () => {
    const node=video.current;if(!node)return;
    if(!node.paused){node.pause();return;}
    setError('');
    try {await node.play();}catch{setError('La lecture est indisponible. Réessayez.');}
  };
  const visit=()=>{screen.current?.scrollIntoView({behavior:'smooth',block:'center'});void toggle();};
  return <section className="sadel-section py-7" aria-label="Sadel — Survol cinématique">
    <div className="mx-auto max-w-5xl px-4 sm:px-7 space-y-5">
      <div className="space-y-2">
        <p className="text-sm founder-gold">Village d’origine · Matam · Fuuta Tooro</p>
        <h2 className="font-display founder-gold text-3xl sm:text-4xl">Sadel</h2>
        <p className="text-base leading-relaxed max-w-3xl">{sadelDescription}</p>
        <p className="text-sm opacity-80">Évocation artistique générée de la vallée — non filmée sur place.</p>
      </div>
      {globe && <SadelGlobe onVisit={visit} />}
      <div ref={screen} className="sadel-screen space-y-0" data-no-translate="true">
        <video ref={video} src={videoAsset.url} poster={posterAsset.url} preload="metadata" playsInline muted={muted}
          className="w-full aspect-video object-contain" aria-label="Survol 3D de Sadel avec narration Pulaar Fuuta Tooro"
          onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}
          onTimeUpdate={e=>setCurrent(e.currentTarget.currentTime)} onError={()=>setError('La vidéo ne peut pas être chargée.')} />
        {captions && <p className="sadel-subtitle" lang="ff">{sadelNarration[paragraph]}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button className="sadel-action h-auto min-h-11 whitespace-normal" onClick={()=>void toggle()}>{playing?<Pause />:<Play />}{playing?'Pause':'Lancer le survol vidéo 3D de Sadel'}</Button>
        <Button className="sadel-control" variant="outline" title="Recommencer" aria-label="Recommencer le survol" onClick={()=>{if(video.current){video.current.currentTime=0;void video.current.play();}}}><RotateCcw /></Button>
        <Button className="sadel-control" variant="outline" title="Narration Pulaar" aria-label={muted?'Activer la narration Pulaar':'Couper la narration'} aria-pressed={!muted} onClick={()=>setMuted(!muted)}>{muted?<VolumeX />:<Volume2 />}</Button>
        <Button className="sadel-control" variant="outline" title="Sous-titres" aria-label="Sous-titres dorés" aria-pressed={captions} onClick={()=>setCaptions(!captions)}><Captions /></Button>
        <Button className="sadel-control" variant="outline" title="Plein écran" aria-label="Plein écran du survol" onClick={()=>void screen.current?.requestFullscreen().catch(()=>setError('Plein écran indisponible.'))}><Maximize2 /></Button>
        <label className="text-sm flex items-center gap-2">Vitesse<select aria-label="Vitesse du survol" value={rate} className="sadel-control rounded-md min-h-11 px-2" onChange={e=>{setRate(e.target.value);if(video.current)video.current.playbackRate=Number(e.target.value);}}><option value="1">Normale</option><option value="0.75">Contemplative</option></select></label>
        <span className="text-sm tabular-nums">{Math.floor(current)} / 35 s</span>
        <Button asChild variant="outline" className="sadel-control" title="Télécharger la vidéo sous-titrée"><a href={downloadAsset.url} download="Sadel-Pulaar-sous-titres.mp4"><Download /><span className="sr-only">Télécharger</span></a></Button>
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="text-base leading-relaxed">{sadelSceneDescriptions[paragraph]}</p>
      <SpeechReaderBar id="sadel-audiodescription" text={sadelSceneDescriptions.join(' ')} uiLanguage={uiLanguage} label="Écouter l’audiodescription" />
      <details className="border-t founder-rule pt-4"><summary className="cursor-pointer founder-gold text-lg">Transcription complète · Pulaar Fuuta Tooro</summary><div data-no-translate="true" lang="ff" className="pulaar-glyph mt-4 space-y-3 text-lg leading-relaxed">{sadelNarration.map(line=><p key={line}>{line}</p>)}</div></details>
    </div>
  </section>;
}