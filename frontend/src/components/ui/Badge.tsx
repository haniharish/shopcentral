import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils';

export type BadgeVariant =
  | 'neutral'
  | 'charcoal'
  | 'terracotta'
  | 'sage'
  | 'gold'
  | 'success'
  | 'warning'
  | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-[var(--color-soft-neutral)] text-[var(--color-charcoal)] border-[var(--color-border)]',
  charcoal: 'bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)] border-[var(--color-charcoal)]',
  terracotta: 'bg-[var(--color-terracotta)] text-white border-[var(--color-terracotta)]',
  sage: 'bg-[#eaede1] text-[var(--color-sage-deep)] border-[#c9d0b4]',
  gold: 'bg-[#f8eed8] text-[#7a5415] border-[#e7be79]',
  success: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[#c6dcc8]',
  warning: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[#ebd7ad]',
  danger: 'bg-[var(--color-danger-bg)] text-[var(--color-danger)] border-[#ebc2bf]',
};

export function Badge({ variant = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[var(--radius-xs)] border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
