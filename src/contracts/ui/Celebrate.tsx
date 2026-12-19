'use client';
import { motion as m, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';
import { motion } from './motion';

const COLORS = ['var(--primary)', 'var(--career-swe)', 'var(--career-sales)', 'var(--xp)', 'var(--success)'];

/** A short confetti burst. Render it when something worth celebrating happens; it removes itself visually after ~1.2 s.
 *  With reduced motion on it renders nothing. */
export function Celebrate({ pieces = 28, burstKey = 0 }: { pieces?: number; burstKey?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (i / pieces) * Math.PI * 2 + ((i * 37) % 10) / 10;
        const dist = 90 + ((i * 53) % 80);
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 40,
          rot: (i * 47) % 360,
          color: COLORS[i % COLORS.length],
          w: 6 + (i % 3) * 2,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pieces, burstKey],
  );
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden">
      {bits.map((b, i) => (
        <m.span
          key={`${burstKey}-${i}`}
          className="absolute block rounded-sm"
          style={{ width: b.w, height: b.w * 1.6, background: b.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 160], opacity: [1, 1, 0], rotate: b.rot, scale: 1 }}
          transition={{ duration: motion.celebrate, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
