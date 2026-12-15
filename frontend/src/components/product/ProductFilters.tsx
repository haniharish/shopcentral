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
      <div className="flex items-center justify-between border-b border-[#1B0E0D] pb-3">
        <h2 className="font-tech text-[11px] font-bold text-[#1B0E0D]">
          FILTERS // REFINE
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="brutal-link font-tech text-[10px] font-bold text-[#C72A09] cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <h3 className="font-tech text-[10px] font-bold text-[#61220F]">
          DEPARTMENT
        </h3>
        <div className="mt-3 flex flex-col gap-1" role="radiogroup" aria-label="Filter by department">
          <button
            type="button"
            role="radio"
            aria-checked={filters.category === 'all'}
            onClick={() => onChange({ ...filters, category: 'all' })}
            className={cn(
              'flex items-center justify-between border px-3 py-2 text-left font-tech text-[11px] font-bold transition-colors duration-300 cursor-pointer',
              filters.category === 'all'
                ? 'border-[#1B0E0D] bg-[#1B0E0D] text-[#31EF07]'
                : 'border-transparent text-[#1B0E0D] hover:border-[#C72A09] hover:bg-white',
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
                  'flex items-center justify-between border px-3 py-2 text-left font-tech text-[11px] font-bold transition-colors duration-300 cursor-pointer',
                  active
                    ? 'border-[#1B0E0D] bg-[#1B0E0D] text-[#31EF07]'
                    : 'border-transparent text-[#1B0E0D] hover:border-[#C72A09] hover:bg-white',
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    'text-[10px] tabular-nums',
                    active ? 'text-[#E3E2DE]/80' : 'text-[#594D4A]',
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
          Price Range (INR)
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
