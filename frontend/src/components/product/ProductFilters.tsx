import type { Category } from '@/types';
import { Button, Input } from '@/components/ui';
import { cn } from '@/utils';

export interface ProductFiltersState {
  category: string;
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
}

export interface ProductFiltersProps {
  categories: Category[];
  filters: ProductFiltersState;
  onChange: (next: ProductFiltersState) => void;
  onReset: () => void;
  className?: string;
}

export function ProductFilters({
  categories,
  filters,
  onChange,
  onReset,
  className,
}: ProductFiltersProps) {
  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.inStockOnly;

  return (
    <div className={cn('space-y-7', className)}>
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-charcoal)]">
          Refine Catalog
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-semibold text-[var(--color-terracotta-text)] hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)]">
          Department
        </h3>
        <div className="mt-3 flex flex-col gap-1.5" role="radiogroup" aria-label="Filter by department">
          <button
            type="button"
            role="radio"
            aria-checked={filters.category === 'all'}
            onClick={() => onChange({ ...filters, category: 'all' })}
            className={cn(
              'flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm transition-colors cursor-pointer',
              filters.category === 'all'
                ? 'bg-[var(--color-charcoal)] font-medium text-[var(--color-warm-ivory)]'
                : 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-neutral)]',
            )}
          >
            <span>All Departments</span>
          </button>

          {categories.map((cat) => {
            const active = filters.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ ...filters, category: cat.slug })}
                className={cn(
                  'flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--color-charcoal)] font-medium text-[var(--color-warm-ivory)]'
                    : 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-neutral)]',
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    active ? 'text-[var(--color-warm-ivory)]/75' : 'text-[var(--color-muted-text)]',
                  )}
                >
                  {cat.productCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)]">
          Price Range (USD)
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Input
            type="number"
            min={0}
            label="Min"
            placeholder="0"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            aria-label="Minimum price"
          />
          <Input
            type="number"
            min={0}
            label="Max"
            placeholder="500"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2.5 text-sm text-[var(--color-charcoal)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
            className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-charcoal)] cursor-pointer"
          />
          <span>In-stock items only</span>
        </label>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" size="sm" fullWidth onClick={onReset}>
          Reset Filters
        </Button>
      )}
    </div>
  );
}
