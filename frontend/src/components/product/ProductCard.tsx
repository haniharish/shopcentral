import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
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
        'group flex flex-col justify-between rounded-none border border-[#D9D9D9] bg-[#E3E2DE] transition-colors duration-300 ease-[var(--ease-editorial)] hover:border-[#C72A09]',
        className,
      )}
    >
      <div>
        <div className="relative overflow-hidden border-b border-[#D9D9D9] bg-[#DCDAD4]">
          <Link
            to={buildProductPath(product.slug)}
            aria-label={`View ${product.name}`}
            className="block"
          >
            <ProductImage
              src={product.images[0]}
              alt={product.name}
              aspectClassName="aspect-[4/5]"
              editorial
            />
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {discountPercent && <Badge variant="terracotta">-{discountPercent}%</Badge>}
            {isOutOfStock && <Badge variant="charcoal">SOLD OUT</Badge>}
            {!isOutOfStock && isLowStock && (
              <Badge variant="warning">LOW STOCK // {product.stock}</Badge>
            )}
          </div>

          <div className="absolute right-0 top-0 flex flex-col items-end">
            <button
              type="button"
              onClick={() => openQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-300 bg-[#31EF07] px-3 py-1.5 font-tech text-[10px] font-bold text-[#1B0E0D] hover:bg-[#1B0E0D] hover:text-[#31EF07] cursor-pointer"
            >
              QUICK VIEW
            </button>
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className={cn(
              'absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center border bg-[#E3E2DE]/95 transition-colors duration-300 cursor-pointer',
              isWishlisted
                ? 'border-[#C72A09] bg-[#C72A09] text-[#E3E2DE]'
                : 'border-[#1B0E0D] text-[#1B0E0D] hover:bg-[#1B0E0D] hover:text-[#31EF07]',
            )}
          >
            <Heart
              className={cn('h-4 w-4', isWishlisted && 'fill-current')}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-tech text-[10px] font-bold text-[#61220F]">
              {product.categoryName}
            </span>
            {typeof product.rating === 'number' ? (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#1B0E0D] tabular-nums">
                <Star className="h-3 w-3 fill-[#1B0E0D]" aria-hidden="true" />
                {product.rating.toFixed(1)}
              </span>
            ) : (
              <span className="font-tech text-[10px] text-[#594D4A]">{product.sku}</span>
            )}
          </div>

          <h3 className="mt-2 font-editorial text-lg font-bold uppercase leading-[1.02] tracking-tight text-[#1B0E0D]">
            <Link
              to={buildProductPath(product.slug)}
              className="brutal-link hover:text-[#C72A09] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-1 text-xs text-[#594D4A]">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#D9D9D9] bg-white/40 px-4 py-3 transition-colors duration-300 group-hover:border-[#C72A09]">
        <div className="flex items-baseline gap-2 font-mono tabular-nums">
          <span className="text-base font-bold text-[#1B0E0D]">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#6E625F] line-through">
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
            'inline-flex h-9 items-center gap-1.5 border px-3 font-tech text-[10px] font-bold transition-colors duration-300 cursor-pointer',
            isOutOfStock
              ? 'border-[#D9D9D9] bg-[#DCDAD4] text-[#594D4A] cursor-not-allowed'
              : 'border-[#1B0E0D] bg-[#1B0E0D] text-[#E3E2DE] hover:border-[#C72A09] hover:bg-[#C72A09]',
          )}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isOutOfStock ? 'Sold Out' : 'Add'}</span>
        </button>
      </div>
    </article>
  );
}
