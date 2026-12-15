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
  neutral: 'bg-[#DCDAD4] text-[#1B0E0D] border-[#D9D9D9]',
  charcoal: 'bg-[#1B0E0D] text-[#E3E2DE] border-[#1B0E0D]',
  terracotta: 'bg-[#C72A09] text-[#E3E2DE] border-[#C72A09]',
  sage: 'bg-[#1B0E0D] text-[#31EF07] border-[#1B0E0D]',
  gold: 'bg-[#31EF07] text-[#1B0E0D] border-[#1B0E0D]',
  success: 'bg-[#E6F3E2] text-[#225C13] border-[#225C13]',
  warning: 'bg-[#F6EFE2] text-[#7D4E0D] border-[#7D4E0D]',
  danger: 'bg-[#FBE9E5] text-[#C72A09] border-[#C72A09]',
};

export function Badge({ variant = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-none border px-2 py-0.5 font-tech text-[10px] font-bold',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
