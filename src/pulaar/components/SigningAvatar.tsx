import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import type {
  SignFacialExpression,
  SignHandshape,
  SignKeyframe,
  UILanguage,
  ValidatedSignEntry,
} from '../types/pulaar';

interface SigningAvatarProps {
  activeSign: ValidatedSignEntry | null;
  keyframeIndex: number;
  speedMultiplier: number;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  uiLanguage: UILanguage;
  showMotionGuide?: boolean;
}

const REST_KEYFRAME: SignKeyframe = {
  rx: 174,
  ry: 214,
  rShape: 'open_flat',
  lx: 86,
  ly: 214,
  lShape: 'open_flat',
  headTilt: 0,
  headShiftX: 0,
  headShiftY: 0,
  expression: 'neutral',
  captionFr: '',
  captionFf: '',
};

/**
 * Computes a natural 2D elbow joint position between shoulder and wrist
 * so arms bend outward and downward rather than snapping in straight lines.
 */
function computeElbow(
  sx: number,
  sy: number,
  wx: number,
  wy: number,
  side: 'left' | 'right'
): { ex: number; ey: number } {
  const mx = (sx + wx) / 2;
  const my = (sy + wy) / 2;
  const dx = wx - sx;
  const dy = wy - sy;
  const dist = Math.hypot(dx, dy);
  const maxReach = 104;
  const bend = Math.max(10, Math.min(34, (maxReach - dist) * 0.45 + 16));
  const outX = side === 'right' ? 1 : -1;
  return {
    ex: mx + outX * bend * 0.72,
    ey: my + bend * 0.78,
  };
}

function renderHandshapeSvg(shape: SignHandshape, side: 'left' | 'right'): React.ReactNode {
  const mirror = side === 'left' ? -1 : 1;
  const skinFill = '#B97A56';
  const skinStroke = '#5B3420';

  switch (shape) {
    case 'fist':
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <rect
            x="-10"
            y="-10"
            width="20"
            height="19"
            rx="7"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
          />
          <path
            d="M-6 -2 H6 M-6 3 H5"
            stroke={skinStroke}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <rect
            x="-11"
            y="-1"
            width="10"
            height="6"
            rx="3"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.5"
          />
        </g>
      );

    case 'thumb_up':
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <rect
            x="-9"
            y="-7"
            width="18"
            height="17"
            rx="6"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
          />
          <rect
            x="-4"
            y="-22"
            width="7"
            height="17"
            rx="3.5"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
          />
          <path
            d="M-5 0 H6 M-5 4 H5"
            stroke={skinStroke}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      );

    case 'point':
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <rect
            x="-9"
            y="-6"
            width="18"
            height="16"
            rx="6"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
          />
          <rect
            x="-3"
            y="-24"
            width="6"
            height="20"
            rx="3"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.5"
          />
        </g>
      );

    case 'cupped':
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <path
            d="M9 -13 C-6 -14 -12 -5 -12 3 C-12 11 -5 14 8 12"
            fill="none"
            stroke={skinStroke}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M9 -13 C-6 -14 -12 -5 -12 3 C-12 11 -5 14 8 12"
            fill="none"
            stroke={skinFill}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
        </g>
      );

    case 'pinch':
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <ellipse
            cx="0"
            cy="3"
            rx="9"
            ry="9"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
          />
          <path
            d="M-6 -2 C-8 -13 2 -16 4 -7"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M5 -2 C8 -12 -1 -15 -3 -6"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      );

    case 'open_spread':
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <ellipse
            cx="0"
            cy="3"
            rx="9.5"
            ry="9"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.5"
          />
          <line x1="-7" y1="-3" x2="-13" y2="-16" stroke={skinStroke} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="-7" y1="-3" x2="-13" y2="-16" stroke={skinFill} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="-2" y1="-5" x2="-3" y2="-21" stroke={skinStroke} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="-2" y1="-5" x2="-3" y2="-21" stroke={skinFill} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="3" y1="-5" x2="6" y2="-20" stroke={skinStroke} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="3" y1="-5" x2="6" y2="-20" stroke={skinFill} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="7" y1="-2" x2="14" y2="-13" stroke={skinStroke} strokeWidth="4" strokeLinecap="round" />
          <line x1="7" y1="-2" x2="14" y2="-13" stroke={skinFill} strokeWidth="2" strokeLinecap="round" />
          <line x1="-8" y1="5" x2="-15" y2="1" stroke={skinStroke} strokeWidth="4" strokeLinecap="round" />
          <line x1="-8" y1="5" x2="-15" y2="1" stroke={skinFill} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'open_flat':
    default:
      return (
        <g transform={`scale(${mirror}, 1)`}>
          <rect
            x="-9"
            y="-18"
            width="18"
            height="27"
            rx="7"
            fill={skinFill}
            stroke={skinStroke}
            strokeWidth="1.6"
          />
          <path
            d="M-3 -16 V-4 M2 -16 V-4 M6 -14 V-4"
            stroke={skinStroke}
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M-9 1 L-14 -4"
            stroke={skinStroke}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M-9 1 L-14 -4"
            stroke={skinFill}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      );
  }
}

function getFacialPaths(expression: SignFacialExpression): {
  leftBrow: string;
  rightBrow: string;
  mouth: string;
} {
  switch (expression) {
    case 'warm_smile':
      return {
        leftBrow: 'M111 72 Q118 68 124 72',
        rightBrow: 'M136 72 Q142 68 149 72',
        mouth: 'M119 101 Q130 111 141 101',
      };
    case 'affirm':
      return {
        leftBrow: 'M111 73 Q118 70 124 73',
        rightBrow: 'M136 73 Q142 70 149 73',
        mouth: 'M121 102 Q130 108 139 102',
      };
    case 'negate':
      return {
        leftBrow: 'M111 72 Q118 75 125 76',
        rightBrow: 'M135 76 Q142 75 149 72',
        mouth: 'M121 104 Q130 100 139 104',
      };
    case 'question':
      return {
        leftBrow: 'M111 69 Q118 65 124 69',
        rightBrow: 'M136 69 Q142 65 149 69',
        mouth: 'M123 103 Q130 105 137 103',
      };
    case 'urgent':
      return {
        leftBrow: 'M111 68 Q118 64 124 70',
        rightBrow: 'M136 70 Q142 64 149 68',
        mouth: 'M122 103 Q130 106 138 103',
      };
    case 'neutral':
    default:
      return {
        leftBrow: 'M111 73 Q118 71 124 73',
        rightBrow: 'M136 73 Q142 71 149 73',
        mouth: 'M122 102 Q130 104 138 102',
      };
  }
}

export const SigningAvatar: React.FC<SigningAvatarProps> = ({
  activeSign,
  keyframeIndex,
  speedMultiplier,
  disabled = false,
  loading = false,
  loadingLabel,
  uiLanguage,
  showMotionGuide = true,
}) => {
  const kf: SignKeyframe =
    loading || disabled || !activeSign || activeSign.keyframes.length === 0
      ? REST_KEYFRAME
      : activeSign.keyframes[keyframeIndex % activeSign.keyframes.length] || REST_KEYFRAME;

  const duration = Math.max(0.28, 0.55 / Math.max(0.4, speedMultiplier));
  const transition = { duration, ease: [0.22, 1, 0.36, 1] as const };

  const rightShoulder = { x: 168, y: 150 };
  const leftShoulder = { x: 92, y: 150 };
  const rightElbow = computeElbow(rightShoulder.x, rightShoulder.y, kf.rx, kf.ry, 'right');
  const leftElbow = computeElbow(leftShoulder.x, leftShoulder.y, kf.lx, kf.ly, 'left');
  const face = getFacialPaths(kf.expression);

  const defaultLoadingText =
    loadingLabel ||
    (uiLanguage === 'ff'
      ? 'Nana loowa keɓe ɗemngal tabitinaaɗe…'
      : 'Chargement des données linguistiques validées…');

  const ariaLabel = loading
    ? defaultLoadingText
    : disabled
    ? uiLanguage === 'ff'
      ? 'Awataar maandeeji ñifaama ngam ndee ɗemngal'
      : 'Avatar en position de repos : traduction désactivée pour cette langue'
    : activeSign
    ? `${activeSign.gloss} — ${uiLanguage === 'ff' ? activeSign.pulaarLabel : activeSign.frLabel}`
    : uiLanguage === 'ff'
    ? 'Awataar maandeeji e darnde fuɗɗoode'
    : 'Avatar en position neutre prêt à signer';

  return (
    <div
      className="relative w-full aspect-[13/12] max-h-[340px] rounded-2xl bg-[#F4F8F6] dark:bg-[#13251F] border border-[#DCE7E1] dark:border-[#223B32] overflow-hidden flex items-center justify-center select-none"
      role="img"
      aria-label={ariaLabel}
      aria-busy={loading}
    >
      {/* Subtle reference horizon behind torso */}
      <svg
        viewBox="0 0 260 260"
        className={`w-full h-full max-w-[330px] transition-opacity duration-300 ${
          loading ? 'opacity-40' : disabled ? 'opacity-55' : 'opacity-100'
        }`}
      >
        <defs>
          <marker
            id="sign-motion-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="5"
            refY="4"
            orient="auto"
          >
            <path d="M1 1 L7 4 L1 7 Z" fill="#B45309" />
          </marker>
        </defs>

        {/* Soft studio arch */}
        <circle cx="130" cy="136" r="102" className="fill-[#E8F1EC] dark:fill-[#1A332A]" />

        {/* Torso / Emerald tunic with subtle gold collar trim */}
        <path
          d="M66 258 L76 164 C79 147 94 140 112 138 L148 138 C166 140 181 147 184 164 L194 258 Z"
          fill="#064E3B"
        />
        <path
          d="M111 138 L130 162 L149 138"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neck */}
        <rect x="118" y="114" width="24" height="28" rx="9" fill="#A96B49" />

        {/* Head with subtle non-manual tilt / nod / shake */}
        <motion.g
          animate={{
            x: kf.headShiftX || 0,
            y: kf.headShiftY || 0,
            rotate: kf.headTilt || 0,
          }}
          transition={transition}
          style={{ originX: '130px', originY: '92px' }}
        >
          {/* Ears */}
          <circle cx="96" cy="88" r="7" fill="#B97A56" stroke="#5B3420" strokeWidth="1.2" />
          <circle cx="164" cy="88" r="7" fill="#B97A56" stroke="#5B3420" strokeWidth="1.2" />

          {/* Face oval */}
          <rect
            x="98"
            y="44"
            width="64"
            height="78"
            rx="30"
            fill="#C0825D"
            stroke="#5B3420"
            strokeWidth="1.5"
          />

          {/* Hair cap */}
          <path
            d="M97 74 C97 46 111 36 130 36 C149 36 163 46 163 74 C156 58 145 52 130 52 C115 52 104 58 97 74 Z"
            fill="#1E1B18"
          />

          {/* Eyebrows */}
          <motion.path
            animate={{ d: face.leftBrow }}
            transition={transition}
            fill="none"
            stroke="#2B1B12"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <motion.path
            animate={{ d: face.rightBrow }}
            transition={transition}
            fill="none"
            stroke="#2B1B12"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Eyes */}
          <circle cx="117" cy="82" r="3.2" fill="#1E1B18" />
          <circle cx="143" cy="82" r="3.2" fill="#1E1B18" />
          <circle cx="118.2" cy="80.9" r="1" fill="#FFFFFF" />
          <circle cx="144.2" cy="80.9" r="1" fill="#FFFFFF" />

          {/* Nose */}
          <path
            d="M130 84 L128 93 Q130 95 133 93"
            fill="none"
            stroke="#7A482D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Mouth */}
          <motion.path
            animate={{ d: face.mouth }}
            transition={transition}
            fill="none"
            stroke="#5B2C1B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Left Arm (viewer left) */}
        <motion.path
          animate={{
            d: `M${leftShoulder.x} ${leftShoulder.y} Q${leftElbow.ex.toFixed(1)} ${leftElbow.ey.toFixed(1)} ${kf.lx} ${kf.ly}`,
          }}
          transition={transition}
          fill="none"
          stroke="#064E3B"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <motion.path
          animate={{
            d: `M${leftElbow.ex.toFixed(1)} ${leftElbow.ey.toFixed(1)} L${kf.lx} ${kf.ly}`,
          }}
          transition={transition}
          fill="none"
          stroke="#B97A56"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Right Arm (viewer right, dominant hand) */}
        <motion.path
          animate={{
            d: `M${rightShoulder.x} ${rightShoulder.y} Q${rightElbow.ex.toFixed(1)} ${rightElbow.ey.toFixed(1)} ${kf.rx} ${kf.ry}`,
          }}
          transition={transition}
          fill="none"
          stroke="#064E3B"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <motion.path
          animate={{
            d: `M${rightElbow.ex.toFixed(1)} ${rightElbow.ey.toFixed(1)} L${kf.rx} ${kf.ry}`,
          }}
          transition={transition}
          fill="none"
          stroke="#B97A56"
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Optional directional motion guide arrow */}
        {!loading && !disabled && showMotionGuide && activeSign?.motionArrow && (
          <line
            x1={activeSign.motionArrow.x1}
            y1={activeSign.motionArrow.y1}
            x2={activeSign.motionArrow.x2}
            y2={activeSign.motionArrow.y2}
            stroke="#B45309"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            markerEnd="url(#sign-motion-arrow)"
            opacity="0.85"
          />
        )}

        {/* Left Hand */}
        <motion.g animate={{ x: kf.lx, y: kf.ly }} transition={transition}>
          {renderHandshapeSvg(kf.lShape, 'left')}
        </motion.g>

        {/* Right Hand (dominant) */}
        <motion.g animate={{ x: kf.rx, y: kf.ry }} transition={transition}>
          {renderHandshapeSvg(kf.rShape, 'right')}
        </motion.g>
      </svg>

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 flex items-center justify-center bg-[#F4F8F6]/60 dark:bg-[#091310]/60 backdrop-blur-[1px] px-4"
        >
          <div className="inline-flex items-center gap-2.5 rounded-xl bg-white dark:bg-[#10201B] border border-[#D4E3DC] dark:border-[#223B32] px-4 py-2.5 shadow-sm">
            <Loader2 className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] animate-spin shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0F1F1A] dark:text-[#ECFDF5]">
              {defaultLoadingText}
            </span>
          </div>
        </div>
      )}

      {!loading && disabled && (
        <div className="absolute inset-x-4 bottom-3 rounded-xl bg-white/95 dark:bg-[#10201B]/95 border border-[#D4E3DC] dark:border-[#223B32] px-3.5 py-2 text-center">
          <p className="text-xs font-medium text-[#334155] dark:text-[#B4C8BF]">
            {uiLanguage === 'ff'
              ? 'Awataar ñifaama : alaa maandeeji tabitinaaɗi tawo.'
              : 'Position neutre · Avatar désactivé faute de données validées.'}
          </p>
        </div>
      )}
    </div>
  );
};
