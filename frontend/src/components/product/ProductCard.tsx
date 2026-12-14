import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/types';
import { APP_CONFIG, buildProductPath } from '@/constants';
import { useCartStore, useUIStore, useWishlistStore } from '@/store';
import { calculateDiscountPercent, cn, formatCurrency } from '@/utils';
import { Badge } from '@/components/ui';
import { ProductImage } from './ProductImage';

export interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const addItemAsync = useCartStore((state) => state.addItemAsync);
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);
  const openQuickView = useUIStore((state) => state.openQuickView);
  const notify = useUIStore((state) => state.notify);
  const toggleWishlistAsync = useWishlistStore((state) => state.toggleItemAsync);
  const isWishlisted = useWishlistStore((state) =>
    state.items.some((item) => item.id === product.id),
  );

  const discountPercent = calculateDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= APP_CONFIG.lowStockThreshold;

  const handleAddToCart = async () => {
    const result = await addItemAsync(product, 1);
    if (!result.added) {
      notify('warning', 'Unable to add item', result.reason);
      return;
    }
    notify('success', 'Added to bag', `${product.name} added to your shopping bag.`);
    openCartDrawer();
  };

  const handleWishlist = async () => {
    try {
      const action = await toggleWishlistAsync(product);
      if (action === 'added') {
        notify('success', 'Saved to wishlist', `${product.name} is saved in your wishlist.`);
      } else {
        notify('info', 'Removed from wishlist', `${product.name} removed from your wishlist.`);
      }
    } catch {
      notify('error', 'Wishlist error', 'Unable to update your saved items right now.');
    }
  };

  return (
    <article
      className={cn(
        'group flex flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white transition-shadow duration-300 hover:shadow-[var(--shadow-sm)]',
        className,
      )}
    >
      <div>
        <div className="relative overflow-hidden rounded-t-[var(--radius-sm)]">
          <Link
            to={buildProductPath(product.slug)}
            aria-label={`View ${product.name}`}
            className="block"
          >
            <ProductImage
              src={product.images[0]}
              alt={product.name}
              aspectClassName="aspect-[4/5]"
            />
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {discountPercent && <Badge variant="terracotta">-{discountPercent}%</Badge>}
            {isOutOfStock && <Badge variant="charcoal">Out of Stock</Badge>}
            {!isOutOfStock && isLowStock && (
              <Badge variant="warning">Only {product.stock} left</Badge>
            )}
          </div>

          <div className="absolute right-3 top-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              aria-pressed={isWishlisted}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-xs transition-colors cursor-pointer',
                isWishlisted
                  ? 'border-[var(--color-terracotta)] text-[var(--color-terracotta)]'
                  : 'border-[var(--color-border)] text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)]',
              )}
            >
              <Heart
                className={cn('h-4 w-4', isWishlisted && 'fill-current')}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => openQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/95 text-[var(--color-charcoal)] shadow-xs transition-colors hover:border-[var(--color-charcoal)] cursor-pointer"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)]">
              {product.categoryName}
            </span>
            {product.newArrival && !discountPercent && (
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-sage-deep)]">
                New
              </span>
            )}
          </div>

          <h3 className="mt-1.5 font-editorial text-lg font-medium leading-snug text-[var(--color-charcoal)]">
            <Link
              to={buildProductPath(product.slug)}
              className="hover:text-[var(--color-terracotta-text)] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <p className="mt-1 line-clamp-1 text-xs text-[var(--color-muted-text)]">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)]/70 px-4 py-3">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-base font-semibold text-[var(--color-charcoal)]">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[var(--color-subtle-text)] line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          aria-label={isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to bag`}
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] px-3 text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer',
            isOutOfStock
              ? 'bg-[var(--color-soft-neutral)] text-[var(--color-muted-text)] cursor-not-allowed'
              : 'bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)] hover:bg-[var(--color-terracotta)]',
          )}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isOutOfStock ? 'Sold Out' : 'Add'}</span>
        </button>
      </div>
    </article>
  );
}
