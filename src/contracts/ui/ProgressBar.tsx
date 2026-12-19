'use client';
import { motion as m } from 'motion/react';
import { motion } from './motion';
import { cn } from './cn';

export function ProgressBar({
  value,
  max = 100,
  label,
  accent = 'var(--primary)',
  className,
}: {
  value: number;
  max?: number;
  label: string; // accessible name, always required
  accent?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn('h-2.5 w-full overflow-hidden rounded-full bg-sunken', className)}
    >
      <m.div
        className="h-full rounded-full"
        style={{ background: accent }}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: motion.slow, ease: motion.ease }}
      />
    </div>
  );
}
