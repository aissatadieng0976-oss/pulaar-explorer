// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React from 'react';
import positiveGridImg from '../../assets/images/africa_3d_emotions_positive_1795895489279.jpg';
import sadFearGridImg from '../../assets/images/africa_3d_emotions_sad_fear_1795895490967.jpg';
import angerPainGridImg from '../../assets/images/africa_3d_emotions_anger_pain_1795895492756.jpg';
import overloadMindGridImg from '../../assets/images/africa_3d_emotions_overload_mind_1795895493735.jpg';
import aideSingleImg from '../../assets/images/africa_3d_emotion_aide_1795895494672.jpg';

type QuadrantPosition = 'tl' | 'tr' | 'bl' | 'br' | 'full';

interface EmotionFaceAsset {
  src: string;
  quadrant: QuadrantPosition;
  accentBarClass: string;
}

/**
 * Mapping of all 17 emotions & feelings to their bespoke 3D expressive African face portraits,
 * honoring PULAAR's validated forest-green (#072B20) & Sahel gold (#D4B059) color system.
 */
const EMOTION_3D_FACE_MAP: Record<string, EmotionFaceAsset> = {
  // Apaisement & joie (Or du Sahel & Émeraude)
  joie: {
    src: positiveGridImg,
    quadrant: 'tl',
    accentBarClass: 'bg-[#D4B059]',
  },
  bien_etre: {
    src: positiveGridImg,
    quadrant: 'tr',
    accentBarClass: 'bg-[#10B981]',
  },

  // Ressentis profonds
  tristesse: {
    src: sadFearGridImg,
    quadrant: 'tl',
    accentBarClass: 'bg-[#38BDF8]',
  },
  solitude: {
    src: sadFearGridImg,
    quadrant: 'tr',
    accentBarClass: 'bg-[#64748B]',
  },
  peur: {
    src: sadFearGridImg,
    quadrant: 'bl',
    accentBarClass: 'bg-[#F59E0B]',
  },
  anxiete: {
    src: sadFearGridImg,
    quadrant: 'br',
    accentBarClass: 'bg-[#E5C675]',
  },
  colere: {
    src: angerPainGridImg,
    quadrant: 'tl',
    accentBarClass: 'bg-[#DC2626]',
  },
  frustration: {
    src: angerPainGridImg,
    quadrant: 'tr',
    accentBarClass: 'bg-[#EA580C]',
  },

  // Surcharge & inconfort physique
  fatigue: {
    src: angerPainGridImg,
    quadrant: 'bl',
    accentBarClass: 'bg-[#B8923A]',
  },
  douleur: {
    src: angerPainGridImg,
    quadrant: 'br',
    accentBarClass: 'bg-[#DC2626]',
  },
  confusion: {
    src: overloadMindGridImg,
    quadrant: 'tl',
    accentBarClass: 'bg-[#D97706]',
  },
  incomprehension: {
    src: overloadMindGridImg,
    quadrant: 'tr',
    accentBarClass: 'bg-[#D4B059]',
  },
  surcharge_sensorielle: {
    src: overloadMindGridImg,
    quadrant: 'bl',
    accentBarClass: 'bg-[#D97706]',
  },

  // Besoins émotionnels exprimés
  besoin_calme: {
    src: positiveGridImg,
    quadrant: 'bl',
    accentBarClass: 'bg-[#10B981]',
  },
  besoin_affection: {
    src: positiveGridImg,
    quadrant: 'br',
    accentBarClass: 'bg-[#EED285]',
  },
  besoin_seul: {
    src: overloadMindGridImg,
    quadrant: 'br',
    accentBarClass: 'bg-[#34D399]',
  },
  besoin_aide: {
    src: aideSingleImg,
    quadrant: 'full',
    accentBarClass: 'bg-[#D4B059]',
  },
};

function getQuadrantClasses(quadrant: QuadrantPosition): string {
  switch (quadrant) {
    case 'tl':
      return 'absolute top-0 left-0 w-[200%] h-[200%] max-w-none object-cover';
    case 'tr':
      return 'absolute top-0 -left-full w-[200%] h-[200%] max-w-none object-cover';
    case 'bl':
      return 'absolute -top-full left-0 w-[200%] h-[200%] max-w-none object-cover';
    case 'br':
      return 'absolute -top-full -left-full w-[200%] h-[200%] max-w-none object-cover';
    case 'full':
    default:
      return 'w-full h-full object-cover object-center';
  }
}

interface Emotion3DAfricanFaceProps {
  emotionId: string;
  alt: string;
  className?: string;
  showAccentBar?: boolean;
}

export const Emotion3DAfricanFace: React.FC<Emotion3DAfricanFaceProps> = ({
  emotionId,
  alt,
  className = 'w-full aspect-square',
  showAccentBar = true,
}) => {
  const asset = EMOTION_3D_FACE_MAP[emotionId] || EMOTION_3D_FACE_MAP.besoin_calme;

  return (
    <div
      className={`relative overflow-hidden bg-[#072B20] flex items-center justify-center ${className}`}
    >
      {/* Square locked portrait viewport prevents any distortion when slicing 2x2 studio sheets */}
      <div className="relative w-full h-full aspect-square overflow-hidden transition-transform duration-300 group-hover:scale-[1.04]">
        <img
          src={asset.src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={getQuadrantClasses(asset.quadrant)}
        />
      </div>

      {/* Subtle validated semantic color bar at bottom edge */}
      {showAccentBar && (
        <span
          aria-hidden="true"
          className={`absolute bottom-0 inset-x-0 h-1 ${asset.accentBarClass}`}
        />
      )}
    </div>
  );
};
