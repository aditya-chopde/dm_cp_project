'use client';

import { useReducedMotion } from 'framer-motion';
import { useUiStore } from '@/lib/store/uiStore';

export function useReducedMotionSafe(): boolean {
  const osReduced = useReducedMotion();
  const userReduced = useUiStore((s) => s.reduceMotion);
  return Boolean(osReduced || userReduced);
}

export const LAB_TRANSITION = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const LAB_STEP_VARIANTS = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};
