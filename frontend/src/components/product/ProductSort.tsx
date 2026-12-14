import type { ProductSortOption, SelectOption } from '@/types';
import { Select } from '@/components/ui';

const SORT_OPTIONS: SelectOption[] = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest Arrivals', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Name: A–Z', value: 'name-asc' },
];

export interface ProductSortProps {
  value: ProductSortOption;
  onChange: (value: ProductSortOption) => void;
}

export function ProductSort({ value, onChange }: ProductSortProps) {
  return (
    <div className="w-48">
      <Select
        aria-label="Sort products"
        options={SORT_OPTIONS}
        value={value}
        onChange={(e) => onChange(e.target.value as ProductSortOption)}
      />
    </div>
  );
}
