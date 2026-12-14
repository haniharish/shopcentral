import type { Product } from '@/types';
import { ProductCardSkeleton } from '@/components/ui';
import { ProductCard } from './ProductCard';
import { cn } from '@/utils';

export interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  skeletonCount?: number;
  columns?: 3 | 4;
  className?: string;
}

export function ProductGrid({
  products,
  isLoading = false,
  skeletonCount = 8,
  columns = 4,
  className,
}: ProductGridProps) {
  const gridColsClass =
    columns === 3
      ? 'grid-cols-1 min-[425px]:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 min-[425px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  if (isLoading) {
    return (
      <div className={cn('grid gap-5 sm:gap-6', gridColsClass, className)}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-5 sm:gap-6', gridColsClass, className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
