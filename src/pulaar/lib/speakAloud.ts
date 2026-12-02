// Plays text with the PULAAR Charon voice from /api/tts (same voice as Pulaar Explorer).
let current: HTMLAudioElement | null = null;

export function stopSpeaking() {
  current?.pause();
  current = null;
}

export async function speakAloud(
  text: string,
  opts: { pulaar?: boolean; dialect?: string; languageName?: string; slow?: boolean } = {}
): Promise<HTMLAudioElement> {
  stopSpeaking();
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      textLanguage: opts.pulaar ? 'ff' : 'other',
      targetLanguageName: opts.languageName,
      fulaniDialectHint: opts.dialect,
      slow: !!opts.slow,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.audioBase64) throw new Error(data.error || 'Voix indisponible.');
  const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
  audio.playbackRate = opts.slow ? 0.85 : 1;
  current = audio;
  await audio.play();
  return audio;
}
