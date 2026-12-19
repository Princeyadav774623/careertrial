'use client';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';

const DAY_START = 9 * 60; // 9:00 AM

/** In-sim clock: jumps to each event's atMinute, then ticks one sim minute per real second. */
export function SimClock({ atMinute }: { atMinute: number }) {
  // Sim minutes since session start; never goes backwards.
  const [minute, setMinute] = useState(atMinute);
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setMinute((m) => Math.max(m, atMinute));
  }, [atMinute]);
  useEffect(() => {
    const id = setInterval(() => setMinute((m) => m + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const total = DAY_START + minute;
  const h = Math.floor(total / 60) % 24;
  const mm = String(total % 60).padStart(2, '0');
  const label = `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
  return (
    <span className="inline-flex items-center gap-1 font-semibold tabular-nums" aria-label={`Time in the simulation: ${label}`}>
      <Icon name="clock" size={18} />
      {label}
    </span>
  );
}
