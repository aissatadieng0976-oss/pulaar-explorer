import React from 'react';
import sahelImg from '../../assets/images/pulaar_hero_sahel_1795496129684.jpg';
import dialogueImg from '../../assets/images/pulaar_dialogue_african_1795496911920.jpg';
import oasisImg from '../../assets/images/africa_north_oasis_heritage_1795500431668.jpg';
import adamaouaImg from '../../assets/images/africa_central_adamaoua_hills_1795500430366.jpg';
import lalibelaImg from '../../assets/images/africa_east_lalibela_highlands_1795500429962.jpg';
import djenneImg from '../../assets/images/africa_west_djenne_sahel_1795500429244.jpg';
import zimbabweImg from '../../assets/images/africa_south_great_zimbabwe_1795500430076.jpg';
import heritageImg from '../../assets/images/pulaar_heritage_tinndi_1795496129976.jpg';
import learningImg from '../../assets/images/pulaar_learning_african_1795496912053.jpg';
import manuscriptImg from '../../assets/images/pulaar_learning_manuscript_1795496130383.jpg';
import bridgeImg from '../../assets/images/pulaar_translation_bridge_1795496129972.jpg';
import variantsImg from '../../assets/images/pulaar_variants_african_1795496911508.jpg';

export const INCLUSION_LANDSCAPE_IMAGES = {
  sahel: sahelImg,
  dialogue: dialogueImg,
  oasis: oasisImg,
  adamaoua: adamaouaImg,
  lalibela: lalibelaImg,
  djenne: djenneImg,
  zimbabwe: zimbabweImg,
  heritage: heritageImg,
  learning: learningImg,
  manuscript: manuscriptImg,
  bridge: bridgeImg,
  variants: variantsImg,
} as const;

export type InclusionChapterBannerKey = keyof typeof INCLUSION_LANDSCAPE_IMAGES;

export const ChapterHeroBanner: React.FC<{
  imageKey: InclusionChapterBannerKey;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageAlt: string;
}> = ({ imageKey, eyebrow, title, subtitle, imageAlt }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#D4B059]/45 shadow-sm min-h-[156px] sm:min-h-[178px] flex items-end">
      <img
        src={INCLUSION_LANDSCAPE_IMAGES[imageKey]}
        alt={imageAlt}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#06261C]/95 via-[#06261C]/72 to-[#06261C]/25"
        aria-hidden="true"
      />
      <div className="relative z-10 w-full p-4 sm:p-6 space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EED285]">
          {eyebrow}
        </p>
        <h3 className="font-display text-lg sm:text-2xl font-bold text-[#FAF5EA] leading-snug">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-[#E2ECE7] max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

/**
 * Dignified, high-contrast custom SVG pictograms styled in PULAAR's emerald & Sahel gold palette.
 * Designed for adults and elders (16–100+ years) — never cartoonish or infantilizing.
 */
export const InclusionVisualPictogram: React.FC<{
  visualKey: string;
  className?: string;
}> = ({ visualKey, className = 'w-11 h-11' }) => {
  const stroke = 'currentColor';

  switch (visualKey) {
    case 'pain':
    case 'emo_pain':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="19" fill="#B45309" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <path d="M24 13v22M13 24h22" stroke="#D97706" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 16l3 3M32 16l-3 3M16 32l3-3M32 32l-3-3" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'fear':
    case 'emo_fear':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <circle cx="18" cy="20" r="2.6" fill={stroke} />
          <circle cx="30" cy="20" r="2.6" fill={stroke} />
          <path d="M15 15c2-1.8 4-2 6-1M33 15c-2-1.8-4-2-6-1" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="24" cy="31" rx="4.5" ry="3.5" stroke={stroke} strokeWidth="2.4" />
        </svg>
      );
    case 'sad':
    case 'emo_sad':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#0D3B2E" fillOpacity="0.14" stroke={stroke} strokeWidth="2.4" />
          <circle cx="18" cy="20" r="2.2" fill={stroke} />
          <circle cx="30" cy="20" r="2.2" fill={stroke} />
          <path d="M17 32c2.2-3 11.8-3 14 0" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M31 24.5c0 2.4-2 4-2 4s-2-1.6-2-4a2 2 0 114 0z" fill="#D4B059" />
        </svg>
      );
    case 'anger':
    case 'emo_anger':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#991B1B" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <path d="M14 16l7 3M34 16l-7 3" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="18" cy="22" r="2.2" fill={stroke} />
          <circle cx="30" cy="22" r="2.2" fill={stroke} />
          <path d="M16 32c3-2.2 13-2.2 16 0" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'confused':
    case 'emo_misunderstood':
    case 'emo_confusion':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <path d="M19 18.5a5 5 0 019.6 1.8c0 3.2-4.6 4-4.6 7" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="24" cy="33" r="2" fill={stroke} />
        </svg>
      );
    case 'tired':
    case 'emo_fatigue':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#0D3B2E" fillOpacity="0.12" stroke={stroke} strokeWidth="2.4" />
          <path d="M14 22c2 1.8 4 1.8 6 0M28 22c2 1.8 4 1.8 6 0" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M19 31h10" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M34 11h5l-5 6h5" stroke="#D4B059" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'help':
    case 'emo_need_help':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.2" stroke={stroke} strokeWidth="2.4" />
          <path d="M15 26l6 5 12-12" stroke="#D4B059" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 11v4M24 33v4M11 24h4M33 24h4" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'calm':
    case 'emo_need_calm':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#0D3B2E" fillOpacity="0.14" stroke={stroke} strokeWidth="2.4" />
          <path d="M14 29c4-10 12-15 20-15-1 10-7 17-17 18" stroke="#D4B059" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 31l12-11" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'noise':
    case 'emo_overload':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <path d="M13 21h6l7-6v18l-7-6h-6z" stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M31 18l6 12M37 18l-6 12" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'light':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="8" fill="#D4B059" fillOpacity="0.35" stroke={stroke} strokeWidth="2.4" />
          <path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5L36 36M36 12l-3.5 3.5M15.5 32.5L12 36" stroke="#D4B059" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'no_touch':
    case 'disagree':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#991B1B" fillOpacity="0.14" stroke={stroke} strokeWidth="2.4" />
          <path d="M18 26V16a2 2 0 114 0v7m0-9a2 2 0 114 0v9m0-7a2 2 0 114 0v11c0 5-3.5 8-8 8h-2c-4 0-6-3-6-7v-5a2 2 0 114 0" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'alone':
    case 'emo_need_alone':
    case 'emo_loneliness':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#0D3B2E" fillOpacity="0.14" stroke={stroke} strokeWidth="2.4" />
          <circle cx="24" cy="18" r="4.5" stroke={stroke} strokeWidth="2.3" />
          <path d="M15 34c1.5-5 4.8-7.5 9-7.5s7.5 2.5 9 7.5" stroke={stroke} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="24" cy="24" r="13" stroke="#D4B059" strokeWidth="1.6" strokeDasharray="3 3" />
        </svg>
      );
    case 'time':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <path d="M24 14v10l7 4" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'unsafe':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 7l14 6v10c0 9.5-6 15.5-14 18-8-2.5-14-8.5-14-18V13l14-6z" fill="#991B1B" fillOpacity="0.18" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 17v9" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="31.5" r="2" fill="#D97706" />
        </svg>
      );
    case 'alt_comm':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="11" width="32" height="22" rx="6" fill="#0D3B2E" fillOpacity="0.14" stroke={stroke} strokeWidth="2.4" />
          <path d="M18 33l-5 6v-6" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="17" cy="22" r="2.2" fill="#D4B059" />
          <circle cx="24" cy="22" r="2.2" fill="#D4B059" />
          <circle cx="31" cy="22" r="2.2" fill="#D4B059" />
        </svg>
      );
    case 'emo_joy':
    case 'emo_wellbeing':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.22" stroke={stroke} strokeWidth="2.4" />
          <circle cx="18" cy="20" r="2.2" fill={stroke} />
          <circle cx="30" cy="20" r="2.2" fill={stroke} />
          <path d="M16 28c2.4 4 13.6 4 16 0" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'emo_anxiety':
    case 'emo_frustration':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.14" stroke={stroke} strokeWidth="2.4" />
          <circle cx="18" cy="20" r="2.2" fill={stroke} />
          <circle cx="30" cy="20" r="2.2" fill={stroke} />
          <path d="M15 30c2-2 4 2 6 0s4 2 6 0 4 2 6 0" stroke={stroke} strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'emo_need_affection':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.18" stroke={stroke} strokeWidth="2.4" />
          <path d="M24 34s-10-6.2-10-12.5a5.5 5.5 0 0110-3.2 5.5 5.5 0 0110 3.2C34 27.8 24 34 24 34z" fill="#D4B059" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#D4B059" fillOpacity="0.16" stroke={stroke} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="6" stroke="#D4B059" strokeWidth="2.4" />
        </svg>
      );
  }
};

/**
 * Interactive dignified SVG Human Silhouette for pointing out pain or discomfort without speaking.
 */
export const InteractiveBodySilhouetteSvg: React.FC<{
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}> = ({ selectedZoneId, onSelectZone }) => {
  const zoneFill = (id: string) =>
    selectedZoneId === id ? '#D4B059' : 'rgba(13, 59, 46, 0.22)';
  const zoneStroke = (id: string) =>
    selectedZoneId === id ? '#072B20' : '#0D3B2E';

  return (
    <svg
      viewBox="0 0 220 340"
      className="w-full max-w-[230px] mx-auto select-none"
      role="group"
      aria-label="Silhouette corporelle interactive pour indiquer une douleur"
    >
      {/* Subtle aura */}
      <ellipse cx="110" cy="170" rx="92" ry="152" fill="#D4B059" fillOpacity="0.08" />

      {/* Head */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Tête"
        onClick={() => onSelectZone('tete')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('tete');
          }
        }}
        className="cursor-pointer focus:outline-none"
      >
        <circle
          cx="110"
          cy="38"
          r="24"
          fill={zoneFill('tete')}
          stroke={zoneStroke('tete')}
          strokeWidth={selectedZoneId === 'tete' ? 3 : 2}
        />
      </g>

      {/* Eyes / Ears */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Yeux et oreilles"
        onClick={() => onSelectZone('yeux_oreilles')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('yeux_oreilles');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="84"
          y="30"
          width="52"
          height="14"
          rx="7"
          fill={selectedZoneId === 'yeux_oreilles' ? '#D4B059' : 'rgba(212, 176, 89, 0.28)'}
          stroke={zoneStroke('yeux_oreilles')}
          strokeWidth={selectedZoneId === 'yeux_oreilles' ? 2.5 : 1.4}
        />
      </g>

      {/* Neck / Throat */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Gorge et cou"
        onClick={() => onSelectZone('gorge_cou')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('gorge_cou');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="97"
          y="63"
          width="26"
          height="18"
          rx="6"
          fill={zoneFill('gorge_cou')}
          stroke={zoneStroke('gorge_cou')}
          strokeWidth={selectedZoneId === 'gorge_cou' ? 3 : 2}
        />
      </g>

      {/* Chest / Heart */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Poitrine et cœur"
        onClick={() => onSelectZone('poitrine')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('poitrine');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="74"
          y="84"
          width="72"
          height="46"
          rx="14"
          fill={zoneFill('poitrine')}
          stroke={zoneStroke('poitrine')}
          strokeWidth={selectedZoneId === 'poitrine' ? 3 : 2}
        />
        <text x="110" y="111" textAnchor="middle" fontSize="11" fontWeight="700" fill="#072B20">
          Poitrine
        </text>
      </g>

      {/* Stomach / Abdomen */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Ventre"
        onClick={() => onSelectZone('ventre')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('ventre');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="77"
          y="134"
          width="66"
          height="48"
          rx="14"
          fill={zoneFill('ventre')}
          stroke={zoneStroke('ventre')}
          strokeWidth={selectedZoneId === 'ventre' ? 3 : 2}
        />
        <text x="110" y="162" textAnchor="middle" fontSize="11" fontWeight="700" fill="#072B20">
          Ventre
        </text>
      </g>

      {/* Back indicator badge */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Dos"
        onClick={() => onSelectZone('dos')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('dos');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="154"
          y="122"
          width="48"
          height="28"
          rx="10"
          fill={selectedZoneId === 'dos' ? '#D4B059' : '#FAF5EA'}
          stroke={zoneStroke('dos')}
          strokeWidth={selectedZoneId === 'dos' ? 2.5 : 1.6}
        />
        <text x="178" y="140" textAnchor="middle" fontSize="11" fontWeight="700" fill="#072B20">
          Dos
        </text>
      </g>

      {/* Left Arm (viewer left = person's right, let's label clearly) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Bras et main droite"
        onClick={() => onSelectZone('bras_droit')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('bras_droit');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="42"
          y="88"
          width="26"
          height="102"
          rx="13"
          fill={zoneFill('bras_droit')}
          stroke={zoneStroke('bras_droit')}
          strokeWidth={selectedZoneId === 'bras_droit' ? 3 : 2}
        />
      </g>

      {/* Right Arm (viewer right = person's left) */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Bras et main gauche"
        onClick={() => onSelectZone('bras_gauche')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('bras_gauche');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="152"
          y="88"
          width="26"
          height="28"
          rx="12"
          fill={zoneFill('bras_gauche')}
          stroke={zoneStroke('bras_gauche')}
          strokeWidth={selectedZoneId === 'bras_gauche' ? 3 : 2}
        />
        <rect
          x="152"
          y="156"
          width="26"
          height="36"
          rx="12"
          fill={zoneFill('bras_gauche')}
          stroke={zoneStroke('bras_gauche')}
          strokeWidth={selectedZoneId === 'bras_gauche' ? 3 : 2}
        />
      </g>

      {/* Right Leg */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Jambe et pied droit"
        onClick={() => onSelectZone('jambe_droite')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('jambe_droite');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="76"
          y="188"
          width="29"
          height="134"
          rx="14"
          fill={zoneFill('jambe_droite')}
          stroke={zoneStroke('jambe_droite')}
          strokeWidth={selectedZoneId === 'jambe_droite' ? 3 : 2}
        />
      </g>

      {/* Left Leg */}
      <g
        role="button"
        tabIndex={0}
        aria-label="Jambe et pied gauche"
        onClick={() => onSelectZone('jambe_gauche')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectZone('jambe_gauche');
          }
        }}
        className="cursor-pointer"
      >
        <rect
          x="115"
          y="188"
          width="29"
          height="134"
          rx="14"
          fill={zoneFill('jambe_gauche')}
          stroke={zoneStroke('jambe_gauche')}
          strokeWidth={selectedZoneId === 'jambe_gauche' ? 3 : 2}
        />
      </g>
    </svg>
  );
};
