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
    'bg-[#1B0E0D] text-[#E3E2DE] hover:bg-[#C72A09] active:bg-[#a52207] border border-[#1B0E0D] hover:border-[#C72A09]',
  secondary:
    'bg-[#DCDAD4] text-[#1B0E0D] hover:bg-[#D9D9D9] border border-[#1B0E0D]',
  accent:
    'bg-[#C72A09] text-[#E3E2DE] hover:bg-[#1B0E0D] active:bg-[#61220F] border border-[#C72A09] hover:border-[#1B0E0D]',
  outline:
    'bg-transparent text-[#1B0E0D] border border-[#1B0E0D] hover:border-[#C72A09] hover:text-[#C72A09] hover:bg-white',
  ghost:
    'bg-transparent text-[#1B0E0D] border border-transparent hover:border-[#D9D9D9] hover:bg-white',
  danger:
    'bg-[#C72A09] text-[#E3E2DE] hover:bg-[#61220F] border border-[#C72A09]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 font-tech text-[11px] font-bold gap-1.5',
  md: 'h-11 px-5 font-tech text-xs font-bold gap-2',
  lg: 'h-12 px-7 font-tech text-xs font-bold gap-2.5',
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
          'inline-flex items-center justify-center rounded-none transition-colors duration-300 ease-[var(--ease-editorial)] cursor-pointer select-none whitespace-nowrap',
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
