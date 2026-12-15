import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import {
  APP_CONFIG,
  ROUTES,
  STORAGE_KEYS,
  buildCategoryPath,
} from '@/constants';
import { useProductDetailQuery, useRelatedProductsQuery } from '@/hooks';
import { useCartStore, useUIStore, useWishlistStore } from '@/store';
import type { Product } from '@/types';
import {
  calculateDiscountPercent,
  cn,
  formatCurrency,
  readStorage,
  writeStorage,
} from '@/utils';
import { Breadcrumbs } from '@/components/navigation';
import { Badge, Button, EmptyState, Skeleton, Tabs } from '@/components/ui';
import { ProductGallery, ProductGrid } from '@/components/product';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, isError } = useProductDetailQuery(id);
  const { data: relatedProducts = [] } = useRelatedProductsQuery(product);

  const addItemAsync = useCartStore((state) => state.addItemAsync);
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);
  const notify = useUIStore((state) => state.notify);
  const toggleWishlistAsync = useWishlistStore((state) => state.toggleItemAsync);
  const isWishlisted = useWishlistStore((state) =>
    product ? state.items.some((item) => item.id === product.id) : false,
  );

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
  }, [id]);

  useEffect(() => {
    if (!product) return;
    const saved = readStorage<Product[]>(STORAGE_KEYS.RECENTLY_VIEWED, []);
    const filtered = saved.filter((item) => item.id !== product.id);
    const updated = [product, ...filtered].slice(0, 5);
    writeStorage(STORAGE_KEYS.RECENTLY_VIEWED, updated);
    setRecentlyViewed(filtered.slice(0, 4));
  }, [product]);

  if (isLoading) {
    return (
      <section className="container-editorial py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Skeleton className="aspect-[4/5] w-full" />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </section>
    );
  }

  if (isError || !product) {
    return (
      <section className="container-editorial py-16">
        <EmptyState
          title="Product not found"
          description="This item may have been removed or is unavailable in the current catalog."
          action={
            <Link to={ROUTES.SHOP}>
              <Button variant="primary">Browse Catalog</Button>
            </Link>
          }
        />
      </section>
    );
  }

  const discountPercent = calculateDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= APP_CONFIG.lowStockThreshold;

  const handleAddToCart = async () => {
    if (isOutOfStock) {
      notify('error', 'Out of stock', 'This product is currently unavailable.');
      return;
    }
    if (quantity <= 0 || quantity > product.stock) {
      notify('warning', 'Invalid quantity', `Please choose between 1 and ${product.stock}.`);
      return;
    }

    const result = await addItemAsync(product, quantity);
    if (!result.added) {
      notify('warning', 'Unable to add item', result.reason);
      return;
    }

    setAddedFeedback(true);
    notify('success', 'Added to shopping bag', `${quantity} × ${product.name}`);
    openCartDrawer();
    window.setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleToggleWishlist = async () => {
    try {
      const action = await toggleWishlistAsync(product);
      if (action === 'added') {
        notify('success', 'Saved to wishlist', product.name);
      } else {
        notify('info', 'Removed from wishlist', product.name);
      }
    } catch {
      notify('error', 'Wishlist error', 'Unable to update your saved items right now.');
    }
  };

  return (
    <section className="container-editorial py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: 'Shop', to: ROUTES.SHOP },
          { label: product.categoryName, to: buildCategoryPath(product.categorySlug) },
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={buildCategoryPath(product.categorySlug)}
                className="brutal-link font-tech text-[11px] font-bold text-[#C72A09]"
              >
                {product.categoryName}
              </Link>
              <span className="font-tech text-[10px] text-[#594D4A]">//</span>
              <span className="font-tech text-[10px] text-[#594D4A]">SKU {product.sku}</span>
              {discountPercent && <Badge variant="terracotta">-{discountPercent}%</Badge>}
            </div>

            <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-bold uppercase leading-[0.94] text-[#1B0E0D]">
              {product.name}
            </h1>

            {product.materialOrOrigin && (
              <p className="mt-2 font-tech text-[10px] font-bold text-[#61220F]">
                {product.materialOrOrigin}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-[#1B0E0D] py-4">
              <div className="flex items-baseline gap-3 font-mono tabular-nums">
                <span className="text-3xl font-bold text-[#1B0E0D]">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base text-[#6E625F] line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>

              {typeof product.rating === 'number' && typeof product.reviewCount === 'number' && (
                <div className="flex items-center gap-1.5 text-xs text-[var(--color-charcoal)]">
                  <Star
                    className="h-4 w-4 fill-[var(--color-muted-gold)] text-[var(--color-muted-gold)]"
                    aria-hidden="true"
                  />
                  <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
                  <span className="text-[var(--color-muted-text)] tabular-nums">
                    ({product.reviewCount} demo reviews)
                  </span>
                </div>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[var(--color-dark-text)]/90">
            {product.description}
          </p>

          {/* Availability */}
          <div className="flex items-center gap-2.5 border border-[#1B0E0D] bg-white px-4 py-3 text-sm">
            <span
              className={cn(
                'h-2.5 w-2.5',
                isOutOfStock
                  ? 'bg-[#C72A09]'
                  : isLowStock
                    ? 'bg-[#7D4E0D]'
                    : 'bg-[#31EF07] border border-[#1B0E0D]',
              )}
            />
            <span className="font-tech text-[11px] font-bold text-[#1B0E0D]">
              {isOutOfStock
                ? 'Out of stock'
                : isLowStock
                  ? `Low stock — only ${product.stock} remaining`
                  : `In stock (${product.stock} units available)`}
            </span>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4">
            {!isOutOfStock && (
              <div className="flex items-center gap-4">
                <label
                  htmlFor="pdp-quantity"
                  className="font-tech text-[10px] font-bold text-[#1B0E0D]"
                >
                  Quantity
                </label>
                <div className="inline-flex items-center border border-[#1B0E0D] bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center text-[#1B0E0D] hover:bg-[#E3E2DE] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="pdp-quantity"
                    type="number"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isNaN(val)) return;
                      setQuantity(Math.min(product.stock, Math.max(1, val)));
                    }}
                    className="h-11 w-14 border-x border-[#1B0E0D] text-center font-mono text-sm font-bold tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                    className="flex h-11 w-11 items-center justify-center text-[#1B0E0D] hover:bg-[#E3E2DE] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                variant="accent"
                size="lg"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1"
                leftIcon={
                  addedFeedback ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <ShoppingBag className="h-4 w-4" />
                  )
                }
              >
                {isOutOfStock
                  ? 'Currently Out of Stock'
                  : addedFeedback
                    ? 'Added to Bag'
                    : 'Add to Bag'}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleToggleWishlist}
                aria-pressed={isWishlisted}
                leftIcon={
                  <Heart
                    className={cn(
                      'h-4 w-4',
                      isWishlisted && 'fill-[var(--color-terracotta)] text-[var(--color-terracotta)]',
                    )}
                  />
                }
              >
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </Button>
            </div>
          </div>

          {/* Delivery Placeholder Info */}
          <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-neutral)]/50 p-4 sm:grid-cols-2 text-xs text-[var(--color-charcoal)]">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-terracotta-text)]" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Complimentary Delivery {formatCurrency(APP_CONFIG.freeShippingThreshold)}+
                </p>
                <p className="mt-0.5 text-[var(--color-muted-text)]">
                  Estimated dispatch configuration placeholder (3–5 business days).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-sage-deep)]" aria-hidden="true" />
              <div>
                <p className="font-semibold">Server-Verified Inventory</p>
                <p className="mt-0.5 text-[var(--color-muted-text)]">
                  Stock and final totals are validated upon order submission.
                </p>
              </div>
            </div>
          </div>

          {/* Specifications Tabs */}
          <div className="pt-2">
            <Tabs
              items={[
                {
                  id: 'specs',
                  label: 'Specifications',
                  content: (
                    <dl className="divide-y divide-[var(--color-border)] rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
                      {product.specifications.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                            {spec.label}
                          </dt>
                          <dd className="text-sm font-medium text-[var(--color-charcoal)]">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ),
                },
                {
                  id: 'shipping',
                  label: 'Shipping & Returns',
                  content: (
                    <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-4 text-sm leading-relaxed text-[var(--color-muted-text)] space-y-2">
                      <p>
                        Standard shipping is {formatCurrency(APP_CONFIG.standardShippingFee)} or
                        complimentary for orders reaching{' '}
                        {formatCurrency(APP_CONFIG.freeShippingThreshold)} in demo storefront mode.
                        Express shipping is available at {formatCurrency(APP_CONFIG.expressShippingFee)}{' '}
                        during checkout.
                      </p>
                      <p>
                        Once connected to the Spring Boot order fulfillment pipeline, tracking
                        updates appear inside your Account Order History.
                      </p>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 border-t border-[var(--color-border)] pt-12">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted-text)]">
                Complementary Pieces
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
                You May Also Consider
              </h2>
            </div>
          </div>
          <ProductGrid products={relatedProducts} columns={4} />
        </div>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="mt-16 border-t border-[var(--color-border)] pt-12">
          <h2 className="mb-7 font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
            Recently Viewed
          </h2>
          <ProductGrid products={recentlyViewed} columns={4} />
        </div>
      )}
    </section>
  );
}
