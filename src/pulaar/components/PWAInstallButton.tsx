import React, { useEffect, useState } from 'react';
import { Download, Monitor, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { type DevicePlatform, usePWAInstall } from '../hooks/usePWAInstall';
import { UI_STRINGS } from '../data/i18n';
import { PulaarLogo } from './Logo';
import type { UILanguage } from '../types/pulaar';

const WELCOME_DISMISSED_KEY = 'pulaar_gpt_pwa_welcome_dismissed_v1';

interface PWAInstallButtonProps {
  uiLanguage: UILanguage;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ uiLanguage }) => {
  const { isInstallable, isInstalled, platform, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [activePlatformTab, setActivePlatformTab] = useState<DevicePlatform>(platform);
  const [showWelcomeTooltip, setShowWelcomeTooltip] = useState(false);
  const t = UI_STRINGS[uiLanguage];

  useEffect(() => {
    setActivePlatformTab(platform);
  }, [platform]);

  useEffect(() => {
    if (isInstalled) {
      setShowWelcomeTooltip(false);
      return;
    }
    try {
      const dismissed = localStorage.getItem(WELCOME_DISMISSED_KEY);
      if (!dismissed) {
        const timer = window.setTimeout(() => {
          setShowWelcomeTooltip(true);
        }, 900);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage access restrictions
    }
    return undefined;
  }, [isInstalled]);

  const dismissWelcome = () => {
    setShowWelcomeTooltip(false);
    try {
      localStorage.setItem(WELCOME_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage write errors
    }
  };

  const handleDirectInstall = async () => {
    const accepted = await install();
    if (accepted) {
      dismissWelcome();
      setShowGuideModal(false);
    }
  };

  const handleHeaderAction = async () => {
    setShowWelcomeTooltip(false);
    if (isInstallable) {
      await handleDirectInstall();
      return;
    }
    setActivePlatformTab(platform);
    setShowGuideModal(true);
  };

  if (isInstalled) {
    return null;
  }

  const renderStepContent = (target: DevicePlatform) => {
    if (target === 'ios') {
      return (
        <ol className="space-y-3 text-sm text-[#334155] dark:text-[#B4C8BF]">
          <li className="flex items-start gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-xs shrink-0 mt-0.5">
              1
            </span>
            <span className="leading-relaxed">
              {t.pwaIosStep1}{' '}
              <Share className="inline w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] align-text-bottom" />
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-xs shrink-0 mt-0.5">
              2
            </span>
            <span className="leading-relaxed">{t.pwaIosStep2}</span>
          </li>
        </ol>
      );
    }

    if (target === 'desktop') {
      return (
        <ol className="space-y-3 text-sm text-[#334155] dark:text-[#B4C8BF]">
          <li className="flex items-start gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-xs shrink-0 mt-0.5">
              1
            </span>
            <span className="leading-relaxed">{t.pwaDesktopStep1}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-xs shrink-0 mt-0.5">
              2
            </span>
            <span className="leading-relaxed">{t.pwaDesktopStep2}</span>
          </li>
        </ol>
      );
    }

    return (
      <ol className="space-y-3 text-sm text-[#334155] dark:text-[#B4C8BF]">
        <li className="flex items-start gap-2.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-xs shrink-0 mt-0.5">
            1
          </span>
          <span className="leading-relaxed">
            {t.pwaAndroidStep1}{' '}
            <MoreVertical className="inline w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] align-text-bottom" />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-xs shrink-0 mt-0.5">
            2
          </span>
          <span className="leading-relaxed">{t.pwaAndroidStep2}</span>
        </li>
      </ol>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={handleHeaderAction}
        aria-label={t.pwaInstallBtn}
        title={t.pwaInstallBtn}
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] shrink-0 ${
          isInstallable
            ? 'bg-[#064E3B] dark:bg-[#059669] text-white hover:bg-[#065F46] dark:hover:bg-[#10B981]'
            : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] border border-[#064E3B]/20 dark:border-[#2C4D41]'
        }`}
      >
        <Download
          className={`w-3.5 h-3.5 shrink-0 ${isInstallable ? 'text-[#FDE047]' : 'text-[#B45309] dark:text-[#FDE047]'}`}
          aria-hidden="true"
        />
        <span className="hidden sm:inline">{t.pwaInstallBtn}</span>
      </button>

      {/* Non-intrusive welcome tooltip anchored below the header so it never blocks the bottom chat bar */}
      {showWelcomeTooltip && !showGuideModal && (
        <div
          role="dialog"
          aria-label={t.pwaWelcomeTitle}
          className="fixed top-16 right-4 left-4 sm:left-auto sm:w-96 z-40 rounded-2xl bg-white dark:bg-[#10201B] border border-[#D4AF37]/45 dark:border-[#D4AF37]/40 shadow-xl p-4 space-y-3 text-[#0F1F1A] dark:text-[#ECFDF5]"
        >
          <div className="flex items-start gap-3">
            <PulaarLogo size={36} className="shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7] leading-snug">
                  {t.pwaWelcomeTitle}
                </h3>
                <button
                  type="button"
                  onClick={dismissWelcome}
                  aria-label={t.pwaWelcomeLater}
                  className="p-1 -mr-1 -mt-1 rounded-lg text-[#64748B] dark:text-[#9AB2A7] hover:text-[#0F1F1A] dark:hover:text-[#ECFDF5] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] min-h-[32px] min-w-[32px] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed">{t.pwaWelcomeSubtitle}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] px-3 py-2.5 text-xs text-[#334155] dark:text-[#B4C8BF] leading-relaxed">
            {platform === 'ios' ? (
              <span>
                <strong className="text-[#0F1F1A] dark:text-[#ECFDF5]">Safari :</strong> {t.pwaIosStep1}{' '}
                <Share className="inline w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] align-text-bottom" /> →{' '}
                {t.pwaIosStep2}
              </span>
            ) : platform === 'android' ? (
              <span>
                <strong className="text-[#0F1F1A] dark:text-[#ECFDF5]">Chrome :</strong> {t.pwaAndroidStep1}{' '}
                <MoreVertical className="inline w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] align-text-bottom" />{' '}
                {t.pwaAndroidStep2}
              </span>
            ) : (
              <span>
                {t.pwaDesktopStep1} {t.pwaDesktopStep2}
              </span>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={dismissWelcome}
              className="px-3 py-2 rounded-xl text-xs font-medium text-[#475569] dark:text-[#9AB2A7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] min-h-[38px]"
            >
              {t.pwaWelcomeLater}
            </button>
            {isInstallable ? (
              <button
                type="button"
                onClick={handleDirectInstall}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-xs font-semibold hover:bg-[#065F46] dark:hover:bg-[#10B981] min-h-[38px]"
              >
                <Download className="w-3.5 h-3.5 text-[#FDE047]" aria-hidden="true" />
                <span>{t.pwaInstallNowBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  dismissWelcome();
                  setActivePlatformTab(platform);
                  setShowGuideModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-xs font-semibold hover:bg-[#065F46] dark:hover:bg-[#10B981] min-h-[38px]"
              >
                <span>{t.pwaWelcomeGuideBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact install guide modal accessible anytime from the header button */}
      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#10201B] border border-[#064E3B]/15 dark:border-[#223B32] p-6 shadow-xl space-y-4 text-[#0F1F1A] dark:text-[#ECFDF5]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <PulaarLogo size={38} className="shrink-0" />
                <div>
                  <h3 id="pwa-guide-title" className="font-display text-base font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                    {t.pwaGuideModalTitle}
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5">{t.appTitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label={t.pwaIosClose}
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#9AB2A7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform selector tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#EEF4F1] dark:bg-[#0D1A16] rounded-xl border border-transparent dark:border-[#223B32]" role="tablist">
              {(
                [
                  ['android', t.pwaTabAndroid, <Smartphone key="a" className="w-3.5 h-3.5" />],
                  ['ios', t.pwaTabIos, <Share key="i" className="w-3.5 h-3.5" />],
                  ['desktop', t.pwaTabDesktop, <Monitor key="d" className="w-3.5 h-3.5" />],
                ] as const
              ).map(([tabId, label, icon]) => (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={activePlatformTab === tabId}
                  onClick={() => setActivePlatformTab(tabId)}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
                    activePlatformTab === tabId
                      ? 'bg-white dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] shadow-sm'
                      : 'text-[#334155] dark:text-[#9AB2A7] hover:text-[#064E3B] dark:hover:text-[#ECFDF5]'
                  }`}
                >
                  {icon}
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-4">
              {renderStepContent(activePlatformTab)}
            </div>

            <div className="flex items-center gap-2 pt-1">
              {isInstallable && (
                <button
                  type="button"
                  onClick={handleDirectInstall}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#D4AF37] text-[#052E22] text-sm font-semibold hover:bg-[#EAB308] transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{t.pwaInstallNowBtn}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className={`${
                  isInstallable
                    ? 'px-4 bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F]'
                    : 'w-full bg-[#064E3B] dark:bg-[#059669] text-white hover:bg-[#065F46] dark:hover:bg-[#10B981]'
                } min-h-[44px] rounded-xl text-sm font-semibold transition-colors`}
              >
                {t.pwaIosClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
