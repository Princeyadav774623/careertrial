'use client';
import { motion as m } from 'motion/react';
import { useState } from 'react';
import { Button, motion } from '@/src/contracts/ui';
import type { Feeling } from '../store';
import { useT, type StringKey } from '../i18n';

/** Five drawn faces. Mouth curve goes from frown (1) to big smile (5). */
function Face({ level }: { level: 1 | 2 | 3 | 4 | 5 }) {
  const mouth = {
    1: 'M15 33 Q24 25 33 33',
    2: 'M16 32 Q24 28 32 32',
    3: 'M16 31 L32 31',
    4: 'M16 29 Q24 34 32 29',
    5: 'M14 28 Q24 38 34 28 Z',
  }[level];
  const brows = level === 1 ? <path d="M13 17 L20 14.5 M35 17 L28 14.5" /> : null;
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
      <circle cx="24" cy="24" r="21" />
      <circle cx="17" cy="21" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="31" cy="21" r="2.2" fill="currentColor" stroke="none" />
      {brows}
      <path d={mouth} fill={level === 5 ? 'currentColor' : 'none'} />
    </svg>
  );
}

export function FeelingCheck({ onDone, accent }: { onDone: (f: Feeling) => void; accent: string }) {
  const t = useT();
  const [rating, setRating] = useState<Feeling['rating'] | null>(null);
  const [word, setWord] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!rating) {
      setError(t('feel.pick'));
      return;
    }
    const w = word.trim();
    if (w && /\s/.test(w)) {
      setError(t('feel.wordError'));
      return;
    }
    onDone({ rating, word: w || undefined });
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <h2 className="text-center text-2xl font-bold">{t('feel.q')}</h2>
      <div role="radiogroup" aria-label={t('feel.q')} className="grid grid-cols-5 gap-2">
        {([1, 2, 3, 4, 5] as const).map((n) => {
          const sel = rating === n;
          return (
            <button
              key={n}
              role="radio"
              aria-checked={sel}
              aria-label={t(`feel.${n}` as StringKey)}
              onClick={() => {
                setRating(n);
                setError(null);
              }}
              className="flex min-h-11 flex-col items-center gap-1 rounded-[var(--radius)] p-1"
              style={{ color: sel ? accent : 'var(--text-muted)' }}
            >
              <m.span className="block aspect-square w-full max-w-14" animate={{ scale: sel ? 1.1 : 1 }} transition={motion.spring}>
                <Face level={n} />
              </m.span>
              <span className={`text-center text-xs leading-tight ${sel ? 'font-bold' : ''}`}>{t(`feel.${n}` as StringKey)}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="feel-word" className="font-semibold">
          {t('feel.word')}
        </label>
        <input
          id="feel-word"
          value={word}
          maxLength={24}
          onChange={(e) => {
            setWord(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error && !!word}
          aria-describedby={error ? 'feel-error' : undefined}
          className="min-h-11 rounded-[var(--radius)] border border-line bg-raised px-3"
        />
        {error && (
          <p id="feel-error" role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      <Button size="lg" accent={accent} onClick={submit}>
        {t('common.continue')}
      </Button>
    </div>
  );
}
