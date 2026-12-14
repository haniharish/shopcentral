import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { buildProductPath } from '@/constants';
import { useCartStore, useUIStore, useWishlistStore } from '@/store';
import { calculateDiscountPercent, cn, formatCurrency } from '@/utils';
import { Badge, Button, Modal } from '@/components/ui';
import { ProductImage } from './ProductImage';

export function ProductQuickView() {
  const product = useUIStore((state) => state.quickViewProduct);
  const closeQuickView = useUIStore((state) => state.closeQuickView);
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);
  const notify = useUIStore((state) => state.notify);
  const addItemAsync = useCartStore((state) => state.addItemAsync);
  const toggleWishlistAsync = useWishlistStore((state) => state.toggleItemAsync);
  const isWishlisted = useWishlistStore((state) =>
    product ? state.items.some((item) => item.id === product.id) : false,
  );

  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) {
    return <Modal isOpen={false} onClose={closeQuickView}><span /></Modal>;
  }

  const discountPercent = calculateDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;

  const handleAdd = async () => {
    const res = await addItemAsync(product, quantity);
    if (!res.added) {
      notify('warning', 'Unable to add item', res.reason);
      return;
    }
    notify('success', 'Added to bag', `${quantity} × ${product.name} added to your bag.`);
    closeQuickView();
    openCartDrawer();
  };

  return (
    <Modal isOpen={Boolean(product)} onClose={closeQuickView} size="xl">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            aspectClassName="aspect-[4/5]"
            priority
          />
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted-text)]">
                {product.categoryName}
              </span>
              {discountPercent && <Badge variant="terracotta">Save {discountPercent}%</Badge>}
            </div>

            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-medium text-[var(--color-charcoal)]">
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[var(--color-charcoal)]">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-[var(--color-subtle-text)] line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--color-dark-text)]/85">
              {product.description}
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs">
              <span
                className={cn(
                  'inline-block h-2 w-2 rounded-full',
                  isOutOfStock ? 'bg-[var(--color-danger)]' : 'bg-[var(--color-success)]',
                )}
              />
              <span className="font-medium text-[var(--color-charcoal)]">
                {isOutOfStock ? 'Currently out of stock' : `${product.stock} available in stock`}
              </span>
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--color-border)] pt-5">
            {!isOutOfStock && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)]">
                  Qty
                </span>
                <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-9 w-9 items-center justify-center text-[var(--color-charcoal)] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                    className="flex h-9 w-9 items-center justify-center text-[var(--color-charcoal)] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                className="flex-1"
                disabled={isOutOfStock}
                onClick={handleAdd}
                leftIcon={<ShoppingBag className="h-4 w-4" />}
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
              </Button>
              <Button
                variant="outline"
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                onClick={async () => {
                  try {
                    const action = await toggleWishlistAsync(product);
                    notify(
                      action === 'added' ? 'success' : 'info',
                      action === 'added' ? 'Saved to wishlist' : 'Removed from wishlist',
                      product.name,
                    );
                  } catch {
                    notify('error', 'Wishlist error', 'Unable to update your saved items right now.');
                  }
                }}
              >
                <Heart
                  className={cn('h-4 w-4', isWishlisted && 'fill-[var(--color-terracotta)] text-[var(--color-terracotta)]')}
                />
              </Button>
            </div>

            <Link
              to={buildProductPath(product.slug)}
              onClick={closeQuickView}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-terracotta-text)] hover:underline"
            >
              <span>View full product specifications</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
