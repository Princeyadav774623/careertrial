'use client';
// Merge adapter (owned by Member 2): maps the props this module was written against
// onto the shared primitives in src/contracts/ui, so every screen uses one design system.
import type { ComponentProps, ReactNode } from 'react';
import {
  Badge as SharedBadge,
  Button as SharedButton,
  Card as SharedCard,
  Celebrate as SharedCelebrate,
  ProgressBar as SharedProgressBar,
  cn,
  motion,
} from '../../contracts/ui';

export { prefersReducedMotion } from '../../contracts/ui';

/** Durations in seconds, taken from the shared motion tokens. */
export const timing = { short: motion.fast, medium: motion.base, ease: motion.ease } as const;

const ACCENT = 'var(--career-swe)';

export function Button({ variant, ...props }: Omit<ComponentProps<typeof SharedButton>, 'variant'> & { variant?: 'outline' }) {
  return <SharedButton variant={variant === 'outline' ? 'secondary' : 'primary'} accent={ACCENT} {...props} />;
}

export function Card({ children }: { children: ReactNode }) {
  return <SharedCard className="h-full overflow-hidden p-0">{children}</SharedCard>;
}

export function Badge({ children }: { children: ReactNode }) {
  return <SharedBadge tone="swe">{children}</SharedBadge>;
}

/** Inline status callout. (The shared Toast is a floating, auto-dismissing message; this module needs in-flow notes.) */
export function Toast({ children }: { children: ReactNode }) {
  return (
    <div role="status" className={cn('rounded-[var(--radius)] bg-swe-soft p-3 text-ink')}>
      {children}
    </div>
  );
}

export function ProgressBar({ value, label = 'Progress through the day' }: { value: number; label?: string }) {
  return <SharedProgressBar value={value} label={label} accent={ACCENT} className="h-1 rounded-none" />;
}

/** Text label plus the shared confetti burst. */
export function Celebrate() {
  return (
    <div role="status" className="relative text-center font-bold text-success">
      All tests passed!
      <SharedCelebrate />
    </div>
  );
}
