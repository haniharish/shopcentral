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
      className={cn('inline-flex items-baseline gap-2 group focus-visible:outline-2', className)}
      aria-label="ShopCentral Home"
    >
      <span
        className={cn(
          'font-editorial text-[22px] sm:text-[24px] font-bold uppercase tracking-[-0.04em] leading-none transition-colors duration-300',
          isLight
            ? 'text-[#E3E2DE] group-hover:text-[#31EF07]'
            : 'text-[#1B0E0D] group-hover:text-[#C72A09]',
        )}
      >
        SHOPCENTRAL
      </span>
      <span
        className={cn(
          'hidden sm:inline-block font-tech text-[10px] font-bold px-1.5 py-0.5 border leading-none',
          isLight
            ? 'border-[#E3E2DE]/30 text-[#E3E2DE]/80'
            : 'border-[#1B0E0D] text-[#1B0E0D] bg-[#E3E2DE]',
        )}
      >
        S.04
      </span>
    </Link>
  );
}
