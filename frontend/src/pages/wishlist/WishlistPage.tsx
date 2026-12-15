import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { ROUTES, buildProductPath } from '@/constants';
import { useCartStore, useUIStore, useWishlistStore } from '@/store';
import { formatCurrency } from '@/utils';
import { Breadcrumbs } from '@/components/navigation';
import { Badge, Button, EmptyState } from '@/components/ui';
import { ProductImage } from '@/components/product';

export function WishlistPage() {
  const items = useWishlistStore((state) => state.items);
  const removeItemAsync = useWishlistStore((state) => state.removeItemAsync);
  const addItemToCartAsync = useCartStore((state) => state.addItemAsync);
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);
  const notify = useUIStore((state) => state.notify);

  const handleMoveToCart = async (productId: string) => {
    const product = items.find((item) => item.id === productId);
    if (!product) return;

    const result = await addItemToCartAsync(product, 1);
    if (!result.added) {
      notify('warning', 'Unable to move item', result.reason);
      return;
    }

    try {
      await removeItemAsync(productId);
    } catch {
      // Cart addition succeeded; ignore secondary wishlist removal error if already removed
    }
    notify('success', 'Moved to shopping bag', `${product.name} moved to your bag.`);
    openCartDrawer();
  };

  return (
    <section className="container-editorial py-10 lg:py-16">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <div className="mt-6 flex flex-col gap-3 border-b border-[#1B0E0D] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-tech text-[10px] font-bold text-[#C72A09]">
            SAVED ARCHIVE // S.04
          </p>
          <h1 className="mt-2 font-editorial text-5xl sm:text-7xl font-bold uppercase text-[#1B0E0D]">
            WISHLIST
          </h1>
        </div>
        <span className="font-tech text-xs font-bold text-[#1B0E0D] tabular-nums border border-[#1B0E0D] bg-white px-3 py-1.5">
          [{items.length} SAVED {items.length === 1 ? 'ITEM' : 'ITEMS'}]
        </span>
      </div>

      {items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<Heart className="h-6 w-6" aria-hidden="true" />}
            title="Your wishlist is empty"
            description="Save pieces while browsing to revisit or move them into your shopping bag anytime."
            action={
              <Link to={ROUTES.SHOP}>
                <Button variant="primary">Discover Products</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => {
            const outOfStock = product.stock <= 0;
            return (
              <article
                key={product.id}
                className="group flex flex-col justify-between border border-[#D9D9D9] bg-[#E3E2DE] transition-colors duration-300 hover:border-[#C72A09]"
              >
                <div>
                  <div className="relative border-b border-[#D9D9D9]">
                    <Link to={buildProductPath(product.slug)} className="block">
                      <ProductImage
                        src={product.images[0]}
                        alt={product.name}
                        aspectClassName="aspect-[4/5]"
                        editorial
                      />
                    </Link>
                    {outOfStock && (
                      <div className="absolute left-3 top-3">
                        <Badge variant="charcoal">Out of Stock</Badge>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await removeItemAsync(product.id);
                          notify('info', 'Removed from wishlist', product.name);
                        } catch {
                          notify('error', 'Wishlist error', 'Unable to remove item right now.');
                        }
                      }}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/95 text-[var(--color-muted-text)] hover:text-[var(--color-danger)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)]">
                      {product.categoryName}
                    </span>
                    <h2 className="mt-1 font-editorial text-lg font-medium text-[var(--color-charcoal)]">
                      <Link
                        to={buildProductPath(product.slug)}
                        className="hover:text-[var(--color-terracotta-text)]"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-base font-semibold tabular-nums text-[var(--color-charcoal)]">
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--color-border)]/70 p-4">
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    disabled={outOfStock}
                    onClick={() => handleMoveToCart(product.id)}
                    leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
                  >
                    {outOfStock ? 'Out of Stock' : 'Move to Bag'}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
