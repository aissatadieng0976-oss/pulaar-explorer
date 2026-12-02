// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type {
  TtsVoicePreset,
  TtsVoicePresetId,
  TtsVoiceProfile,
  TtsVoiceProfileId,
} from '../types/pulaar';

export const DEFAULT_TTS_VOICE_PROFILE: TtsVoiceProfileId = 'Charon';
export const DEFAULT_TTS_VOICE_PRESET: TtsVoicePresetId = 'homme';

export const TTS_VOICE_PRESETS: TtsVoicePreset[] = [
  {
    id: 'homme',
    voiceName: 'Charon',
    labelFr: 'Voix masculine authentique (Charon)',
    labelFf: 'Daande gorko laaɓtunde (Charon)',
    subtitleFr: 'Grave, posée & chaleureuse · Gemini TTS',
    subtitleFf: 'Deeƴnde, luggunde e welnde · Gemini TTS',
    descriptionFr:
      'Voix masculine adulte d’origine, douce, légèrement grave et chaleureuse, calibrée pour parler couramment le Pulaar et toutes les langues du monde avec naturel.',
    descriptionFf:
      'Daande gorko mawɗo, deeƴnde, luggunde seeɗa e welnde, feewnaande ngam haalde Pulaar e ɗemɗe aduna fof no laaɓiri.',
    previewFr:
      'Bienvenue sur Pulaagu. Vous écoutez Charon, la voix masculine unique et naturelle de votre compagnon.',
    previewFf:
      'Bisimilla e Pulaagu. Aɗa heɗoo Charon, daande gorko deeƴnde e welnde. No mbadda ? Jam tan, a jaaraama sanne !',
    previewEn:
      'Welcome to Pulaagu. You are listening to Charon, the warm, calm, natural male voice.',
  },
];

export const TTS_VOICE_PROFILES: TtsVoiceProfile[] = [
  {
    id: 'Charon',
    label: 'Charon (Voix masculine)',
    toneFr: 'Grave, posée & chaleureuse',
    toneFf: 'Deeƴnde, luggunde e welnde',
    descriptionFr:
      'Voix masculine adulte d’origine, douce, légèrement grave et chaleureuse pour le Pulaar et toutes les langues du monde.',
    descriptionFf:
      'Daande gorko mawɗo, deeƴnde, luggunde seeɗa e welnde ngam Pulaar e ɗemɗe aduna fof.',
    previewFr:
      'Bienvenue sur Pulaagu. Voici Charon, votre voix masculine naturelle et posée.',
    previewFf:
      'Bisimilla. Ko miin woni Charon, daande gorko deeƴnde e welnde e Pulaagu. No mbadda ?',
    previewEn:
      'Welcome to Pulaagu. This is Charon, your warm, calm, slightly deep male voice.',
  },
];

export function isValidTtsVoiceProfile(value: unknown): value is TtsVoiceProfileId {
  return value === 'Charon';
}

export function isValidTtsVoicePreset(value: unknown): value is TtsVoicePresetId {
  return value === 'homme';
}

export function getVoicePresetById(_id: TtsVoicePresetId): TtsVoicePreset {
  return TTS_VOICE_PRESETS[0];
}

export function presetForVoiceProfile(_voiceName: TtsVoiceProfileId): TtsVoicePresetId {
  return 'homme';
}
