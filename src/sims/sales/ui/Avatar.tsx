'use client';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/contracts/ui/motion';
import type { PersonaId } from '../types';

export type AvatarMood = 'still' | 'ringing' | 'listening' | 'thinking' | 'speaking';

const look: Record<PersonaId, { back: string; skin: string; hair: string; cloth: string }> = {
  ramesh: { back: '#ffe3b8', skin: '#c98a5b', hair: '#3a3532', cloth: '#f7f3ea' },
  farida: { back: '#d5ecff', skin: '#d9a06f', hair: '#2d2327', cloth: '#ffffff' },
  vikram: { back: '#e4defa', skin: '#a86f47', hair: '#1f1b1c', cloth: '#33415c' },
};

/** Illustrated shop owners. Drawn in code, so there are no image files and no real faces. */
export function Avatar({ id, mood = 'still', size = 56 }: { id: PersonaId; mood?: AvatarMood; size?: number }) {
  const reduced = usePrefersReducedMotion();
  const live = reduced ? 'still' : mood;
  const c = look[id];
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }} aria-hidden>
      {live === 'ringing' && (
        <motion.span
          className="absolute inset-0 rounded-full border-4 border-accent"
          animate={{ scale: [1, 1.25], opacity: [0.7, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      {live === 'speaking' && (
        <motion.span
          className="absolute -inset-1.5 rounded-full border-4 border-accent/50"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 0.7, repeat: Infinity }}
        />
      )}
      <svg viewBox="0 0 120 120" width={size} height={size} className="relative rounded-full">
        <rect width="120" height="120" fill={c.back} />
        <motion.g
          initial={false}
          animate={{ y: live === 'listening' ? 3 : 0, scale: live === 'listening' ? 1.05 : 1, rotate: live === 'thinking' ? -3 : 0 }}
          transition={{ duration: 0.4 }}
          style={{ transformOrigin: '60px 100px' }}
        >
          {id === 'farida' && <path d="M32 60c0-42 56-42 56 0v28H32z" fill={c.hair} />}
          <path d="M16 122c2-26 22-32 44-32s42 6 44 32z" fill={c.cloth} stroke="#00000018" />
          <rect x="51" y="76" width="18" height="20" rx="8" fill={c.skin} />
          <ellipse cx="60" cy="58" rx="23" ry="27" fill={c.skin} />
          {id === 'ramesh' && (
            <>
              <path d="M37 52c-2-30 48-30 46 0-4-12-10-15-23-15s-19 3-23 15z" fill={c.hair} />
              <path d="M47 69c4-5 10-5 13-2 3-3 9-3 13 2-5 1-9 1-13-1-4 2-8 2-13 1z" fill={c.hair} />
              <path d="M52 92l8 10 8-10" fill="none" stroke="#c9bfa8" strokeWidth="2.5" />
            </>
          )}
          {id === 'farida' && (
            <>
              <path d="M36 56c0-32 48-32 48 0-8-4-14-12-18-17-6 8-18 14-30 17z" fill={c.hair} />
              <g fill="none" stroke="#5b3b2c" strokeWidth="2">
                <circle cx="50" cy="58" r="7.5" />
                <circle cx="70" cy="58" r="7.5" />
                <path d="M57.500 58h5" />
              </g>
              <path d="M48 92l12 14 12-14" fill="none" stroke="#9cc3e6" strokeWidth="3" />
            </>
          )}
          {id === 'vikram' && (
            <>
              <path d="M36 54c-3-34 51-34 48 0-3-9-6-14-12-16-10 3-24 2-31 1-3 4-4 9-5 15z" fill={c.hair} />
              <path d="M38 62c1 34 43 34 44 0-3 8-8 10-12 9-5-2-15-2-20 0-4 1-9-1-12-9z" fill={c.hair} />
              <path d="M50 91l10 12 10-12z" fill="#fff" />
              <path d="M58 98h4l2 22h-8z" fill="#b3403f" />
            </>
          )}
          <motion.g initial={false} animate={{ y: live === 'thinking' ? -2.5 : 0 }}>
            <circle cx="50" cy="57" r="2.800" fill="#1d1d1f" />
            <circle cx="70" cy="57" r="2.800" fill="#1d1d1f" />
          </motion.g>
          <motion.ellipse
            cx="60"
            cy={76}
            rx="6"
            fill="#7d2f2f"
            initial={false}
            animate={{ ry: live === 'speaking' ? [1.2, 4.5, 2, 5, 1.2] : 1.3 }}
            transition={live === 'speaking' ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }}
          />
        </motion.g>
      </svg>
    </span>
  );
}
