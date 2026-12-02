import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_TTS_VOICE_PRESET,
  DEFAULT_TTS_VOICE_PROFILE,
} from '../data/voiceProfiles';
import type { TtsVoicePresetId, TtsVoiceProfileId } from '../types/pulaar';

const STORAGE_KEY_HANDS_FREE = 'pulaar_gpt_hands_free_mode_v1';
const STORAGE_KEY_COMPLETION_CHIME = 'pulaar_completion_chime_v1';
const STORAGE_KEY_SPEECH_RATE = 'pulaar_speech_rate_v2';
const STORAGE_KEY_SPEECH_VOLUME = 'pulaar_speech_volume_v1';

interface VoiceProfileContextValue {
  voiceProfile: TtsVoiceProfileId;
  setVoiceProfile: (id: TtsVoiceProfileId) => void;
  voicePreset: TtsVoicePresetId;
  applyVoicePreset: (presetId: TtsVoicePresetId) => void;
  handsFreeMode: boolean;
  setHandsFreeMode: (enabled: boolean) => void;
  toggleHandsFreeMode: () => void;
  completionChimeEnabled: boolean;
  setCompletionChimeEnabled: (enabled: boolean) => void;
  toggleCompletionChime: () => void;
  speechRate: number;
  setSpeechRate: (rate: number) => void;
  speechVolume: number;
  setSpeechVolume: (volume: number) => void;
  preferredFrenchVoiceUri: string;
  setPreferredFrenchVoiceUri: (uri: string) => void;
}

const VoiceProfileContext = createContext<VoiceProfileContextValue>({
  voiceProfile: DEFAULT_TTS_VOICE_PROFILE,
  setVoiceProfile: () => undefined,
  voicePreset: DEFAULT_TTS_VOICE_PRESET,
  applyVoicePreset: () => undefined,
  handsFreeMode: false,
  setHandsFreeMode: () => undefined,
  toggleHandsFreeMode: () => undefined,
  completionChimeEnabled: true,
  setCompletionChimeEnabled: () => undefined,
  toggleCompletionChime: () => undefined,
  speechRate: 1.0,
  setSpeechRate: () => undefined,
  speechVolume: 1,
  setSpeechVolume: () => undefined,
  preferredFrenchVoiceUri: '',
  setPreferredFrenchVoiceUri: () => undefined,
});

export const VoiceProfileProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Strictly locked to the single original male Gemini TTS voice ("Charon" / "homme")
  const voiceProfile: TtsVoiceProfileId = 'Charon';
  const voicePreset: TtsVoicePresetId = 'homme';

  const [handsFreeMode, setHandsFreeModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_HANDS_FREE) === 'true';
    } catch {
      return false;
    }
  });

  const [completionChimeEnabled, setCompletionChimeEnabledState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COMPLETION_CHIME);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [speechRate, setSpeechRateState] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem(STORAGE_KEY_SPEECH_RATE));
      if (Number.isFinite(raw) && raw >= 0.7 && raw <= 1.4) return raw;
    } catch {
      // Ignore storage read errors
    }
    return 1.0;
  });

  const [speechVolume, setSpeechVolumeState] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem(STORAGE_KEY_SPEECH_VOLUME));
      if (Number.isFinite(raw) && raw >= 0.2 && raw <= 1) return raw;
    } catch {
      // Ignore storage read errors
    }
    return 1;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HANDS_FREE, handsFreeMode ? 'true' : 'false');
    } catch {
      // Ignore storage quota errors
    }
  }, [handsFreeMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_COMPLETION_CHIME,
        completionChimeEnabled ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [completionChimeEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SPEECH_RATE, String(speechRate));
    } catch {
      // Ignore storage quota errors
    }
  }, [speechRate]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SPEECH_VOLUME, String(speechVolume));
    } catch {
      // Ignore storage quota errors
    }
  }, [speechVolume]);

  const setVoiceProfile = useCallback((_id: TtsVoiceProfileId) => {
    // Strictly locked to Charon
  }, []);

  const applyVoicePreset = useCallback((_presetId: TtsVoicePresetId) => {
    // Strictly locked to Charon (homme)
  }, []);

  const setHandsFreeMode = useCallback((enabled: boolean) => {
    setHandsFreeModeState(enabled);
  }, []);

  const toggleHandsFreeMode = useCallback(() => {
    setHandsFreeModeState((prev) => !prev);
  }, []);

  const setCompletionChimeEnabled = useCallback((enabled: boolean) => {
    setCompletionChimeEnabledState(enabled);
  }, []);

  const toggleCompletionChime = useCallback(() => {
    setCompletionChimeEnabledState((prev) => !prev);
  }, []);

  const setSpeechRate = useCallback((rate: number) => {
    const clamped = Math.min(1.4, Math.max(0.7, Math.round(rate * 20) / 20));
    setSpeechRateState(clamped);
  }, []);

  const setSpeechVolume = useCallback((volume: number) => {
    const clamped = Math.min(1, Math.max(0.2, Math.round(volume * 20) / 20));
    setSpeechVolumeState(clamped);
  }, []);

  const setPreferredFrenchVoiceUri = useCallback((_uri: string) => {
    // System browser voices are permanently disabled
  }, []);

  return (
    <VoiceProfileContext.Provider
      value={{
        voiceProfile,
        setVoiceProfile,
        voicePreset,
        applyVoicePreset,
        handsFreeMode,
        setHandsFreeMode,
        toggleHandsFreeMode,
        completionChimeEnabled,
        setCompletionChimeEnabled,
        toggleCompletionChime,
        speechRate,
        setSpeechRate,
        speechVolume,
        setSpeechVolume,
        preferredFrenchVoiceUri: '',
        setPreferredFrenchVoiceUri,
      }}
    >
      {children}
    </VoiceProfileContext.Provider>
  );
};

export function useVoiceProfile(): VoiceProfileContextValue {
  return useContext(VoiceProfileContext);
}
