'use client';
import { ProgressBar } from '@/src/contracts/ui';
import { Icon } from './Icon';
import { useT } from '../i18n';

/** XP is open-ended; the bar shows progress within the current 500-XP band. */
export function XpBar({ xp, accent = 'var(--xp)' }: { xp: number; accent?: string }) {
  const t = useT();
  const band = 500;
  return (
    <div className="flex items-center gap-3">
      <span className="flex items-center gap-1 font-bold text-xp">
        <Icon name="star" size={20} />
        {t('xp.total', { n: xp })}
      </span>
      <ProgressBar value={xp % band} max={band} label={t('xp.label')} accent={accent} className="flex-1" />
    </div>
  );
}
