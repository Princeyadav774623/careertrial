'use client';
import { motion } from 'motion/react';
import { duration, ease, usePrefersReducedMotion } from '@/contracts/ui/motion';
import type { RubricRow } from '../scoring';

export function Rubric({ rows }: { rows: RubricRow[] }) {
  const reduced = usePrefersReducedMotion();
  return (
    <ul className="space-y-4">
      {rows.map((row, i) => (
        <li key={row.id}>
          <div className="flex items-baseline justify-between gap-3 text-[15px]">
            <span className="font-medium">{row.label}</span>
            <span className="tabular-nums text-muted">
              {row.points} / {row.max}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line/70" aria-hidden>
            <motion.div
              className="h-full rounded-full bg-accent"
              initial={{ width: reduced ? `${(row.points / row.max) * 100}%` : 0 }}
              animate={{ width: `${(row.points / row.max) * 100}%` }}
              transition={{ duration: reduced ? 0 : duration.slow, delay: reduced ? 0 : i * 0.1, ease }}
            />
          </div>
          <p className="mt-1.5 text-sm text-muted">{row.why}</p>
        </li>
      ))}
    </ul>
  );
}
