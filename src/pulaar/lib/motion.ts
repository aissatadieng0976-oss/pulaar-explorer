import type { Transition, Variants } from 'framer-motion';

export const APP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const APP_TRANSITION: Transition = {
  duration: 0.24,
  ease: APP_EASE,
};

export const SPRING_MESSAGE: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 28,
  mass: 0.82,
};

export interface ChatMessageMotionCustom {
  isUser: boolean;
  delay?: number;
}

export const CHAT_MESSAGE_VARIANTS: Variants = {
  initial: ({ isUser }: ChatMessageMotionCustom) => ({
    opacity: 0,
    y: isUser ? 20 : 24,
    x: isUser ? 18 : -16,
    scale: isUser ? 0.94 : 0.95,
  }),
  animate: ({ isUser, delay = 0 }: ChatMessageMotionCustom) => ({
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: isUser ? 420 : 340,
      damping: isUser ? 28 : 27,
      mass: isUser ? 0.78 : 0.86,
      delay,
      opacity: { duration: 0.22, ease: APP_EASE, delay },
    },
  }),
  exit: ({ isUser }: ChatMessageMotionCustom) => ({
    opacity: 0,
    y: -8,
    x: isUser ? 10 : -10,
    scale: 0.97,
    transition: { duration: 0.16, ease: APP_EASE },
  }),
};

export const CHAT_MESSAGE_REDUCED_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18, ease: APP_EASE } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: APP_EASE } },
};

export const CHAT_MESSAGE_ACTIONS_VARIANTS: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, delay: 0.06, ease: APP_EASE },
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: { duration: 0.14, ease: APP_EASE },
  },
};

export const TAB_VIEW_VARIANTS: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: APP_EASE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.14, ease: APP_EASE },
  },
};

export const MODAL_BACKDROP_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18, ease: APP_EASE } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: APP_EASE } },
};

export const MODAL_PANEL_VARIANTS: Variants = {
  initial: { opacity: 0, y: 12, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.97,
    transition: { duration: 0.15, ease: APP_EASE },
  },
};

export const STAGGER_LIST_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.16,
      ease: APP_EASE,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14, ease: APP_EASE },
  },
};

export const STAGGER_ITEM_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    scale: 0.985,
  },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.28,
      ease: APP_EASE,
      delay: Math.min(typeof index === 'number' ? index : 0, 10) * 0.045,
    },
  }),
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.985,
    transition: { duration: 0.14, ease: APP_EASE },
  },
};

