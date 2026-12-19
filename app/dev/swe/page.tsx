'use client';
import DevHost from '@/src/contracts/devHost';
import sweModule from '@/src/sims/swe';

export default function Page() {
  return (
    <div style={{ ['--career-accent' as string]: 'var(--career-swe)', ['--career-accent-soft' as string]: 'var(--career-swe-soft)' } as React.CSSProperties}>
      <DevHost module={sweModule} />
    </div>
  );
}
