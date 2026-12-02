// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React from 'react';
import {
  BookOpen,
  CreditCard,
  Headphones,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { AccessibilityWorkspace } from './AccessibilityWorkspace';
import { InclusionAutonomyStudio } from './InclusionAutonomyStudio';
import { PushNotificationsButton } from './PushNotificationsButton';
import { ShareAppButton } from './ShareAppButton';
import { PWAInstallButton } from './PWAInstallButton';
import { CreatorSignatureCard } from './CreatorSignatureCard';
import { DualAccessibilityModeBar } from './InclusiveAccessibilityOverlay';
import { useTheme } from '../context/ThemeContext';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import type { usePushNotifications } from '../hooks/usePushNotifications';
import oasisImg from '../assets/images/africa_north_oasis_heritage_1795500431668.jpg';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

interface AccessibilityHubWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  billingToken?: string | null;
  push: ReturnType<typeof usePushNotifications>;
  onOpenSettings: () => void;
  onOpenSubscriptions: () => void;
  onSendTextToChat: (text: string) => void;
}

export const AccessibilityHubWorkspace: React.FC<
  AccessibilityHubWorkspaceProps
> = ({
  uiLanguage,
  variantId,
  billingToken,
  push,
  onOpenSettings,
  onOpenSubscriptions,
  onSendTextToChat,
}) => {
  const { isDark, toggleTheme, calmReading, setCalmReading } = useTheme();
  const { voicePreset, applyVoicePreset } = useVoiceProfile();
  const isFr = uiLanguage === 'fr';
  const isFf = uiLanguage === 'ff';

  return (
    <div className="w-full pb-10">
      {/* Dedicated Illustrated Header for Accessibilité & Paramètres */}
      <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#C5983D]/35">
        <img
          src={oasisImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#06261C]/94 via-[#06261C]/86 to-[#0D3B2E]/78"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-6 space-y-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C675]">
              {isFf
                ? 'Newaare & Teelte · Pulaagu'
                : 'Accessibilité & Confort universel'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] tracking-tight">
              {isFr
                ? 'Confort, mode vocal & préférences'
                : isFf
                ? 'Newaare, daande e cuɓe maa'
                : 'Accessibility, Voice Mode & Settings'}
            </h1>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/88 leading-relaxed">
              {isFr
                ? 'Retrouvez en un seul endroit la communication visuelle, le mode vocal pour personnes aveugles et malvoyantes, la lecture apaisée, vos choix de voix et votre confort.'
                : 'Find voice assistance for blind and low-vision users, visual communication, calm reading, voice profiles, and app preferences in one clear space.'}
            </p>
          </div>

          {/* Primary Automatic Blind / Deaf Mode Switches */}
          <DualAccessibilityModeBar uiLanguage={uiLanguage} />

          {/* Quick Comfort & Account Action Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-start font-semibold min-h-[58px] hover:brightness-105 transition-all"
            >
              <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold leading-snug">
                  {isFr ? 'Voix & Paramètres' : 'Voice & Settings'}
                </div>
                <div className="text-[11px] opacity-85 leading-snug">
                  {isFr ? 'Voix, langue, contraste' : 'Voice, language, contrast'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCalmReading(!calmReading)}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#06261C]/75 hover:bg-[#0D3B2E]/85 border border-[#E5C675]/35 text-[#FAF5EA] text-start min-h-[58px] transition-colors backdrop-blur-xs"
            >
              <BookOpen
                className="w-5 h-5 text-[#E5C675] shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold leading-snug">
                  {isFr ? 'Lecture apaisée' : 'Calm reading'}
                </div>
                <div className="text-[11px] text-[#FAF5EA]/80 leading-snug">
                  {calmReading
                    ? isFr
                      ? 'Activée'
                      : 'Active'
                    : isFr
                    ? 'Désactivée'
                    : 'Off'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#06261C]/75 hover:bg-[#0D3B2E]/85 border border-[#E5C675]/35 text-[#FAF5EA] text-start min-h-[58px] transition-colors backdrop-blur-xs"
            >
              {isDark ? (
                <Sun
                  className="w-5 h-5 text-[#E5C675] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Moon
                  className="w-5 h-5 text-[#E5C675] shrink-0"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold leading-snug">
                  {isDark
                    ? isFr
                      ? 'Mode sombre'
                      : 'Dark mode'
                    : isFr
                    ? 'Mode clair'
                    : 'Light mode'}
                </div>
                <div className="text-[11px] text-[#FAF5EA]/80 leading-snug">
                  {isFr ? 'Changer l’apparence' : 'Switch theme'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenSubscriptions}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#06261C]/75 hover:bg-[#0D3B2E]/85 border border-[#E5C675]/35 text-[#FAF5EA] text-start min-h-[58px] transition-colors backdrop-blur-xs"
            >
              <CreditCard
                className="w-5 h-5 text-[#E5C675] shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold leading-snug">
                  {isFf ? 'Coggital' : isFr ? 'Abonnement' : 'Subscription'}
                </div>
                <div className="text-[11px] text-[#FAF5EA]/80 leading-snug">
                  {isFf
                    ? 'Meere · Standard · Premium'
                    : isFr
                    ? 'Gratuit · Standard · Premium'
                    : 'Free · Standard · Premium'}
                </div>
              </div>
            </button>
          </div>

          {/* Quick Voice Gender Selection (Masculine default / Féminine) + App Tools */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#FAF5EA]/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#FAF5EA]/85">
                <Headphones className="w-3.5 h-3.5 text-[#E5C675]" aria-hidden="true" />
                <span>{isFf ? 'Daande Pulaagu :' : isFr ? 'Voix Pulaagu :' : 'Pulaagu Voice:'}</span>
              </span>
                <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-[#EED285] text-[#06261C] text-xs font-semibold min-h-[34px] whitespace-nowrap">
                  {isFf
                    ? 'Daande gorko (Charon)'
                    : isFr
                    ? 'Voix masculine unique (Charon)'
                    : 'Single male voice (Charon)'}
                </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <PushNotificationsButton uiLanguage={uiLanguage} push={push} />
              <ShareAppButton uiLanguage={uiLanguage} />
              <PWAInstallButton uiLanguage={uiLanguage} />
            </div>
          </div>
        </div>
      </section>

      {/* Full Interactive Handicap, Communication, Autonomie & Éveil Sensoriel Studio (100% free & offline) */}
      <InclusionAutonomyStudio
        uiLanguage={uiLanguage}
        onSendTextToChat={onSendTextToChat}
      />

      {/* Full Existing AccessibilityWorkspace Preserved Underneath */}
      <AccessibilityWorkspace
        uiLanguage={uiLanguage}
        variantId={variantId}
        billingToken={billingToken}
        onSendTextToChat={onSendTextToChat}
      />

      {/* Rubrique « À propos » — Signature officielle */}
      <section
        aria-label={isFf ? 'Baɗte Pulaagu' : 'À propos de Pulaagu'}
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-6"
      >
        <CreatorSignatureCard variant="about" />
      </section>
    </div>
  );
};
