'use client';
// Merge adapter (owned by Member 3): maps the props this module was written against
// onto the shared primitives in src/contracts/ui and the shared motion tokens.
import { useReducedMotion } from 'motion/react';
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import {
  Badge as SharedBadge,
  Button as SharedButton,
  Card as SharedCard,
  Celebrate as SharedCelebrate,
  ProgressBar as SharedProgressBar,
  Toast as SharedToast,
  motion,
} from '@/contracts/ui';

export { prefersReducedMotion } from '@/contracts/ui';

export const duration = { fast: motion.fast, base: motion.base, slow: motion.slow } as const;
export const ease = motion.ease;
export const spring = motion.spring;
export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() ?? false;
}

const ACCENT = 'var(--career-sales)';

export function Button(props: ComponentProps<typeof SharedButton>) {
  return <SharedButton accent={ACCENT} {...props} />;
}

/** The shared Card has default padding; a padding class passed here wins over it. */
export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  const strong = className.replace(/(^|\s)(p[xytrbl]?-\d+(?:\.\d+)?)(?=\s|$)/g, '$1$2!');
  return <SharedCard className={strong} {...rest} />;
}

type Tone = 'neutral' | 'accent' | 'good' | 'warn' | 'bad';
const TONES = { neutral: 'neutral', accent: 'sales', good: 'success', warn: 'warning', bad: 'danger' } as const;
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <SharedBadge tone={TONES[tone]}>{children}</SharedBadge>;
}

export function Toast({ children, onClose }: { children: ReactNode; onClose(): void }) {
  return (
    <SharedToast open onClose={onClose} durationMs={5000}>
      {children}
    </SharedToast>
  );
}

export function ProgressBar(props: { value: number; max?: number; label: string }) {
  return <SharedProgressBar accent={ACCENT} {...props} />;
}

export function Celebrate({ show }: { show: boolean }) {
  return show ? <SharedCelebrate /> : null;
}
