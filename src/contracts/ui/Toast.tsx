'use client';
import { AnimatePresence, motion as m, useReducedMotion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { motion } from './motion';
import { cn } from './cn';

/** Full-width toast pinned to the bottom (above bottom nav). Controlled: pass `open` and `onClose`. */
export function Toast({
  open,
  onClose,
  children,
  durationMs = 3500,
  tone = 'neutral',
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  durationMs?: number;
  tone?: 'neutral' | 'success' | 'xp' | 'danger';
}) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!open || durationMs <= 0) return;
    const t = setTimeout(onClose, durationMs);
    return () => clearTimeout(t);
  }, [open, durationMs, onClose]);

  const toneCls = {
    neutral: 'bg-ink text-raised',
    success: 'bg-success text-on-accent',
    xp: 'bg-xp-soft text-ink border border-xp',
    danger: 'bg-danger text-on-accent',
  }[tone];

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="status"
          aria-live="polite"
          className={cn('fixed inset-x-3 bottom-20 z-50 mx-auto max-w-lg rounded-[var(--radius)] p-4 shadow-lg', toneCls)}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: motion.base, ease: motion.ease }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}
