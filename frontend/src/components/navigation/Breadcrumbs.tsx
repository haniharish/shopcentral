import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ROUTES } from '@/constants';
import { cn } from '@/utils';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center flex-wrap gap-1.5 text-xs', className)}>
      <Link
        to={ROUTES.HOME}
        className="text-[var(--color-muted-text)] transition-colors hover:text-[var(--color-charcoal)]"
      >
        Home
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-[var(--color-subtle-text)]" aria-hidden="true" />
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="text-[var(--color-muted-text)] transition-colors hover:text-[var(--color-charcoal)]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={cn(
                  isLast ? 'font-medium text-[var(--color-charcoal)]' : 'text-[var(--color-muted-text)]',
                )}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
