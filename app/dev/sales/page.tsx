'use client';
import { DevHost } from '@/contracts/devHost';
import salesModule from '@/sims/sales';

export default function SalesDevPage() {
  return (
    <div style={{ ['--career-accent' as string]: 'var(--career-sales)', ['--career-accent-soft' as string]: 'var(--career-sales-soft)' } as React.CSSProperties}>
      <DevHost module={salesModule} />
    </div>
  );
}
