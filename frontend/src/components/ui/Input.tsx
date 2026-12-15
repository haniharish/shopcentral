import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftAddon,
      rightAddon,
      className,
      containerClassName,
      id,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="font-tech text-[10px] font-bold text-[#1B0E0D]"
          >
            {label}
            {required && (
              <span className="ml-1 text-[#C72A09]" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative flex items-center">
          {leftAddon && (
            <div className="pointer-events-none absolute left-3.5 flex items-center text-[#594D4A]">
              {leftAddon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={cn(
              'h-11 w-full rounded-none border bg-white px-3.5 text-sm text-[#1B0E0D] transition-colors duration-300',
              'placeholder:text-[#6E625F]',
              'focus:border-[#C72A09] focus:outline-none',
              'disabled:cursor-not-allowed disabled:bg-[#DCDAD4]/60 disabled:opacity-70',
              error
                ? 'border-[#C72A09] focus:border-[#C72A09]'
                : 'border-[#1B0E0D]/30 hover:border-[#1B0E0D]',
              Boolean(leftAddon) && 'pl-10',
              Boolean(rightAddon) && 'pr-10',
              className,
            )}
            {...props}
          />

          {rightAddon && (
            <div className="absolute right-3 flex items-center text-[var(--color-muted-text)]">
              {rightAddon}
            </div>
          )}
        </div>

        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-[var(--color-danger)]">
            {error}
          </p>
        )}

        {!error && hint && (
          <p id={hintId} className="text-xs text-[var(--color-muted-text)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
