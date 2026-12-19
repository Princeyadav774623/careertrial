// src/contracts/ui/motion.ts — FROZEN after kickoff
export const motion = {
  fast: 0.15, base: 0.25, slow: 0.4, celebrate: 1.2,   // seconds
  ease: [0.2, 0.8, 0.2, 1] as const,
  spring: { type: 'spring', stiffness: 300, damping: 24 } as const,
};
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
