import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)] hover:bg-[#38342f] active:bg-[#191714] border border-[var(--color-charcoal)]',
  secondary:
    'bg-[var(--color-soft-neutral)] text-[var(--color-charcoal)] hover:bg-[#ded7ca] active:bg-[#d2cab9] border border-[var(--color-border)]',
  accent:
    'bg-[var(--color-terracotta)] text-white hover:bg-[var(--color-terracotta-hover)] active:bg-[#a94426] border border-[var(--color-terracotta)]',
  outline:
    'bg-transparent text-[var(--color-charcoal)] border border-[var(--color-border-strong)] hover:border-[var(--color-charcoal)] hover:bg-[var(--color-soft-neutral)]/50',
  ghost:
    'bg-transparent text-[var(--color-charcoal)] border border-transparent hover:bg-[var(--color-soft-neutral)]/70',
  danger:
    'bg-[var(--color-danger)] text-white hover:bg-[#993027] border border-[var(--color-danger)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs tracking-wide gap-1.5',
  md: 'h-11 px-5 text-sm tracking-wide gap-2',
  lg: 'h-12 px-7 text-sm tracking-wider uppercase gap-2.5',
  icon: 'h-10 w-10 p-0',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          'inline-flex items-center justify-center rounded-[var(--radius-sm)] font-medium transition-colors duration-200 cursor-pointer select-none whitespace-nowrap',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            {loadingText ? <span>{loadingText}</span> : children}
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
