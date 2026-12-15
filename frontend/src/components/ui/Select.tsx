import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import type { SelectOption } from '@/types';
import { cn } from '@/utils';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      options,
      placeholder,
      error,
      className,
      containerClassName,
      id,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <label
            htmlFor={selectId}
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

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'h-11 w-full appearance-none rounded-none border bg-white pl-3.5 pr-10 font-mono text-xs uppercase tracking-wider text-[#1B0E0D] transition-colors duration-300 cursor-pointer',
              'focus:border-[#C72A09] focus:outline-none',
              'disabled:cursor-not-allowed disabled:bg-[#DCDAD4]/60',
              error
                ? 'border-[#C72A09]'
                : 'border-[#1B0E0D]/30 hover:border-[#1B0E0D]',
              className,
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-text)]"
            aria-hidden="true"
          />
        </div>

        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-[var(--color-danger)]">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = 'Select';
