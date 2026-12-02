import React, { useId, useRef } from 'react';
import { PulaarLogo } from './Logo';

interface CreatorSignatureCardProps {
  /** 'footer' for discreet Home page footer plaque, 'about' for the À propos section */
  variant?: 'footer' | 'about';
  className?: string;
  /** Optional invisible 5-tap gesture for private Owner/Admin access */
  onSecretOwnerTap?: () => void;
}

/**
 * Signature personnelle et officielle de la créatrice de PULAAR :
 * Aissata yaya haajii Konte
 * Calligraphie manuscrite dorée sur vert profond avec arabesque dorée raffinée.
 */
export const CreatorSignatureCard: React.FC<CreatorSignatureCardProps> = ({
  variant = 'footer',
  className = '',
  onSecretOwnerTap,
}) => {
  const uid = useId().replace(/:/g, '');
  const arabesqueGradId = `pulaar-arabesque-${uid}`;
  const isAbout = variant === 'about';
  const tapTimestampsRef = useRef<number[]>([]);

  const handleCardClick = () => {
    if (!onSecretOwnerTap) return;
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((ts) => now - ts <= 2500);
    recent.push(now);
    tapTimestampsRef.current = recent;
    if (recent.length >= 5) {
      tapTimestampsRef.current = [];
      onSecretOwnerTap();
    }
  };

  return (
    <div
      onClick={onSecretOwnerTap ? handleCardClick : undefined}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#072B20] via-[#06261C] to-[#041A13] border border-[#C8A047]/35 shadow-[0_8px_28px_rgba(4,26,19,0.16)] text-center ${
        isAbout ? 'px-6 py-7 sm:px-8 sm:py-8' : 'px-5 py-6 sm:px-7 sm:py-7'
      } ${className}`}
    >
      {/* Subtle inner champagne-gold hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-xl border border-[#D4B059]/20"
      />

      {/* Soft ambient gold halo behind the signature */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-72 h-28 rounded-full bg-[#D4B059]/10 blur-2xl"
      />

      <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center">
        {isAbout && (
          <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E5C675]/80 mb-3">
            À propos
          </div>
        )}

        {/* Brand Emblem & Official Title */}
        <div className="flex items-center justify-center gap-2.5">
          <PulaarLogo size={isAbout ? 30 : 26} className="shrink-0" />
          <span className="font-display text-lg sm:text-xl font-semibold tracking-[0.22em] text-[#EED285]">
            Pulaagu
          </span>
        </div>

        <p className="mt-1.5 font-display italic text-sm sm:text-[15px] text-[#FAF5EA]/88 tracking-wide">
          Une langue, une identité, un héritage.
        </p>

        {/* Fine gold separator */}
        <div
          aria-hidden="true"
          className="my-4 w-16 h-px bg-gradient-to-r from-transparent via-[#D4B059]/65 to-transparent"
        />

        {/* Creator Attribution Line */}
        <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.18em] text-[#E5C675]/85">
          Une création signée
        </p>

        {/* Feminine, Calligraphic Handwritten Golden Signature */}
        <p
          lang="fr"
          dir="ltr"
          className={`mt-1.5 font-signature text-gold-calligraphy signature-glow select-none px-2 leading-[1.2] ${
            isAbout
              ? 'text-4xl sm:text-[46px]'
              : 'text-[34px] sm:text-[42px]'
          }`}
        >
          Aissata yaya haajii Konte
        </p>

        {/* Delicate Golden Arabesque Flourish underneath the signature */}
        <svg
          width="240"
          height="24"
          viewBox="0 0 240 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mt-1 w-48 sm:w-60 h-5 opacity-95"
        >
          <defs>
            <linearGradient id={arabesqueGradId} x1="8" y1="12" x2="232" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D4B059" stopOpacity="0" />
              <stop offset="22%" stopColor="#D4B059" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#FAF0CA" stopOpacity="1" />
              <stop offset="78%" stopColor="#D4B059" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#D4B059" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Left graceful arabesque scroll */}
          <path
            d="M112 12C96 12 88 4.5 74 6.5C63 8 61 16 50 15.5C38 15 30 9.5 14 11.5"
            stroke={`url(#${arabesqueGradId})`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M104 12.2C93 15.2 84 18.2 74 15.2"
            stroke={`url(#${arabesqueGradId})`}
            strokeWidth="0.85"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
          {/* Right graceful arabesque scroll (mirror) */}
          <path
            d="M128 12C144 12 152 4.5 166 6.5C177 8 179 16 190 15.5C202 15 210 9.5 226 11.5"
            stroke={`url(#${arabesqueGradId})`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M136 12.2C147 15.2 156 18.2 166 15.2"
            stroke={`url(#${arabesqueGradId})`}
            strokeWidth="0.85"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
          {/* Central Fulani diamond jewel accent */}
          <path
            d="M120 7.2L124.2 12L120 16.8L115.8 12L120 7.2Z"
            fill={`url(#${arabesqueGradId})`}
          />
          <circle cx="109.5" cy="12" r="1.05" fill="#EED285" fillOpacity="0.8" />
          <circle cx="130.5" cy="12" r="1.05" fill="#EED285" fillOpacity="0.8" />
        </svg>

        {/* Official Copyright Notice */}
        <p className="mt-3.5 text-[11px] sm:text-xs text-[#FAF5EA]/68 tracking-wide">
          © 2026 PULAAR — Tous droits réservés.
        </p>
      </div>
    </div>
  );
};
