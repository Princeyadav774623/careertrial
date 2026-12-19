'use client';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Optional accent override, e.g. 'var(--career-swe)' */
  accent?: string;
}

const variants: Record<Variant, string> = {
  primary: 'bg-[var(--btn-accent,var(--primary))] text-on-accent hover:brightness-110',
  secondary: 'bg-raised text-ink border border-line hover:bg-sunken',
  ghost: 'bg-transparent text-ink hover:bg-sunken',
  danger: 'bg-danger text-on-accent hover:brightness-110',
};
const sizes: Record<Size, string> = {
  md: 'min-h-11 px-4 text-base',
  lg: 'min-h-12 px-6 text-lg',
  icon: 'h-11 w-11 p-0',
};

/** Tap target is always ≥ 44 × 44 px. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', accent, className, style, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[var(--radius)] font-semibold',
        'transition-[filter,background-color] duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      style={accent ? ({ ...style, ['--btn-accent' as string]: accent } as React.CSSProperties) : style}
      {...rest}
    />
  );
});
