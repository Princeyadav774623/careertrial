'use client';
import { Badge, Button, Card, Celebrate, ProgressBar } from '@/sims/sales/ui/kit';
import type { PanelProps } from '../panel';
import { reached, TARGET_LABEL } from '../types';

export function MorningTarget({ event, onDone }: PanelProps<'morning_target'>) {
  const { target, brief } = event.payload;
  return (
    <Card className="p-8">
      <h2 className="text-2xl font-semibold tracking-tight">{target ? 'Today’s target' : 'Your first day'}</h2>
      <p className="mt-3 max-w-xl text-lg text-muted">{brief}</p>
      <Button className="mt-6" onClick={() => onDone(null)}>
        Start the day
      </Button>
    </Card>
  );
}

export function WrapUp({ actual, target, results, onDone }: PanelProps<'wrap_up'>) {
  return (
    <Card className="relative p-8">
      <Celebrate show={results.some((r) => r.outcome === 'success')} />
      <h2 className="text-2xl font-semibold tracking-tight">End of the day</h2>
      {target && (
        <div className="mt-5 max-w-md">
          <p className="mb-2 text-[15px]">
            {TARGET_LABEL[target.of]}: <strong>{reached(actual, target.of)}</strong> of {target.count}
          </p>
          <ProgressBar value={reached(actual, target.of)} max={target.count} label={TARGET_LABEL[target.of]} />
        </div>
      )}
      <ul className="mt-6 divide-y divide-line">
        {results.map((r) => (
          <li key={r.eventId} className="flex items-center justify-between gap-4 py-3 text-[15px]">
            <span>{r.note}</span>
            <Badge tone={r.outcome === 'success' ? 'good' : r.outcome === 'partial' ? 'warn' : 'bad'}>{r.score}</Badge>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">These scores are about today’s tasks, not about you.</p>
      <Button className="mt-6" onClick={() => onDone(null)}>
        Finish the day
      </Button>
    </Card>
  );
}
