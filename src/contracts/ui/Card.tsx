import type { HTMLAttributes } from 'react';
import { cn } from './cn';

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-[var(--radius)] border border-line bg-raised p-4 shadow-sm', className)}
      {...rest}
    />
  );
}
