import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { cn } from '@/utils';

interface LogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function Logo({ variant = 'dark', className }: LogoProps) {
  const isLight = variant === 'light';

  return (
    <Link
      to={ROUTES.HOME}
      className={cn('inline-flex items-center gap-2.5 group focus-visible:rounded-sm', className)}
      aria-label="ShopCentral Home"
    >
      <span
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border transition-transform duration-200 group-hover:scale-[1.03]',
          isLight
            ? 'border-[var(--color-muted-gold)]/40 bg-[var(--color-warm-ivory)] text-[var(--color-charcoal)]'
            : 'border-[var(--color-charcoal)] bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)]',
        )}
      >
        <span className="font-editorial text-base font-semibold leading-none tracking-tight">S</span>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-editorial text-lg sm:text-xl font-semibold tracking-tight',
            isLight ? 'text-[var(--color-warm-ivory)]' : 'text-[var(--color-charcoal)]',
          )}
        >
          ShopCentral
        </span>
        <span
          className={cn(
            'hidden sm:block text-[9px] font-medium uppercase tracking-[0.22em]',
            isLight ? 'text-[var(--color-warm-ivory)]/65' : 'text-[var(--color-muted-text)]',
          )}
        >
          Contemporary House
        </span>
      </span>
    </Link>
  );
}
