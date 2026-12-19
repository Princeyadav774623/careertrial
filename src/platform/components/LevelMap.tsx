'use client';
import { motion as m, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, motion } from '@/src/contracts/ui';
import type { LevelInfo } from '../game';
import { Icon } from './Icon';
import { useT } from '../i18n';
import { store } from '../store';

const SEEN_KEY = 'careertrial:seen-unlocked';
const X = [50, 70, 50, 30]; // winding path, % of width
const ROW = 230; // px per level

function readSeen(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

/** Vertical winding path. Nodes: locked, current (pulsing ring) or done (check). */
export function LevelMap({ levels, accent }: { levels: LevelInfo[]; accent: string }) {
  const t = useT();
  const reduce = useReducedMotion();
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [now, setNow] = useState(0);

  // Nodes unlocked since the last visit pop in with the shared spring; their path segment draws in.
  useEffect(() => {
    const seen = readSeen();
    const unlocked = levels.filter((l) => l.status !== 'locked').map((l) => l.scenario.id);
    const newly = unlocked.filter((id) => !seen.has(id));
    /* eslint-disable react-hooks/set-state-in-effect */
    setFresh(new Set(newly.length === unlocked.length && unlocked.length === 1 ? [] : newly));
    setNow(Date.now());
    /* eslint-enable react-hooks/set-state-in-effect */
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, ...newly]));
  }, [levels]);

  const height = levels.length * ROW;
  const pts = levels.map((_, i) => ({ x: X[i % X.length], y: i * ROW + 60 }));

  return (
    <div className="relative w-full overflow-x-hidden" style={{ height }}>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
        {pts.slice(1).map((p, i) => {
          const a = pts[i];
          const d = `M ${a.x} ${a.y} C ${a.x} ${a.y + ROW / 2}, ${p.x} ${p.y - ROW / 2}, ${p.x} ${p.y}`;
          const reached = levels[i + 1].status !== 'locked';
          const isFresh = fresh.has(levels[i + 1].scenario.id);
          return (
            <g key={i}>
              <path d={d} stroke="var(--border)" strokeWidth={6} fill="none" vectorEffect="non-scaling-stroke" strokeDasharray="2 10" strokeLinecap="round" />
              {reached && (
                <m.path
                  d={d}
                  stroke={accent}
                  strokeWidth={6}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  initial={isFresh && !reduce ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, ease: motion.ease }}
                />
              )}
            </g>
          );
        })}
      </svg>
      <ol className="absolute inset-0">
        {levels.map((l, i) => {
          const p = pts[i];
          const waiting = l.status === 'current' && l.nextUnlockAt > now && now > 0;
          const isFresh = fresh.has(l.scenario.id);
          return (
            <li key={l.level} className="absolute flex w-40 -translate-x-1/2 flex-col items-center text-center" style={{ left: `${p.x}%`, top: p.y - 32 }}>
              <m.div
                className="relative flex h-16 w-16 items-center justify-center rounded-full border-4 font-bold"
                style={{
                  borderColor: l.status === 'locked' ? 'var(--border)' : accent,
                  background: l.status === 'done' ? accent : 'var(--surface-raised)',
                  color: l.status === 'done' ? 'var(--text-on-accent)' : l.status === 'locked' ? 'var(--text-muted)' : accent,
                }}
                initial={isFresh && !reduce ? { scale: 0.4 } : false}
                animate={{ scale: 1 }}
                transition={{ ...motion.spring, delay: isFresh ? 0.5 : 0 }}
              >
                {l.status === 'current' && !reduce && (
                  <span aria-hidden className="absolute -inset-2 animate-ping rounded-full border-2 opacity-40" style={{ borderColor: accent }} />
                )}
                {l.status === 'done' ? <Icon name="check" size={28} /> : l.status === 'locked' ? <Icon name="lock" size={24} /> : <span className="text-xl">{l.level}</span>}
              </m.div>
              <p className="mt-1 rounded-md bg-surface px-1.5 text-sm font-bold">{t('map.level', { n: l.level })}</p>
              <p className="rounded-md bg-surface px-1.5 text-sm leading-tight">{l.scenario.title}</p>
              {l.totalSessions > 1 && l.status !== 'locked' && (
                <p className="rounded-md bg-surface px-1.5 text-xs text-muted">{t('map.sessions', { done: l.sessionsDone, total: l.totalSessions })}</p>
              )}
              {l.status === 'locked' && <p className="rounded-md bg-surface px-1.5 text-xs text-muted">{t('map.locked', { n: l.level - 1 })}</p>}
              {l.status === 'current' && !waiting && (
                <Link
                  href={`/play/${l.scenario.id}`}
                  className="mt-1 inline-flex min-h-11 items-center gap-1 rounded-[var(--radius)] px-4 font-semibold text-on-accent"
                  style={{ background: accent }}
                >
                  <Icon name="play" size={16} />
                  {t('map.play')}
                </Link>
              )}
              {waiting && (
                <div className="mt-1 flex flex-col items-center gap-1">
                  <p className="text-xs text-muted">{t('map.nextDay')}</p>
                  <Button variant="secondary" className="text-sm" onClick={() => store.setWeekUnlock(l.scenario.id, 0)}>
                    {t('map.jumpDay')}
                  </Button>
                </div>
              )}
              {l.status === 'done' && (
                <Link href={`/play/${l.scenario.id}?replay=1`} className="mt-1 inline-flex min-h-11 items-center rounded-md bg-surface px-1.5 text-sm font-semibold underline" style={{ color: accent }}>
                  {t('map.replay')}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
