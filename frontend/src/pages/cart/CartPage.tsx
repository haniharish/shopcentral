import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { ROUTES } from '@/constants';
import { useCartStore, useUIStore } from '@/store';
import { Breadcrumbs } from '@/components/navigation';
import { Button, ConfirmDialog, EmptyState } from '@/components/ui';
import { CartItem, CartSummary } from '@/components/cart';
import { useState } from 'react';

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const clearCartAsync = useCartStore((state) => state.clearCartAsync);
  const itemCount = useCartStore((state) => state.getItemCount());
  const notify = useUIStore((state) => state.notify);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleClearCart = async () => {
    const res = await clearCartAsync();
    setConfirmClearOpen(false);
    if (res.cleared) {
      notify('info', 'Shopping bag cleared', 'All items have been removed from your bag.');
    } else if (res.reason) {
      notify('error', 'Unable to clear bag', res.reason);
    }
  };

  return (
    <section className="container-editorial py-10 lg:py-16">
      <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

      <div className="mt-6 flex flex-col gap-3 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            Your Selection
          </p>
          <h1 className="mt-1.5 font-editorial text-4xl font-medium text-[var(--color-charcoal)]">
            Shopping Bag
          </h1>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-[var(--color-muted-text)] tabular-nums">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)] hover:underline cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Bag</span>
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
            title="Your shopping bag is currently empty"
            description="Browse our curated collections across Fashion, Electronics, Home & Living, Beauty, Accessories, and Lifestyle."
            action={
              <Link to={ROUTES.SHOP}>
                <Button variant="primary" size="lg">
                  Explore Catalog
                </Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-5 sm:px-6 divide-y divide-[var(--color-border)]">
            {items.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <CartSummary />
          </aside>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={handleClearCart}
        title="Clear shopping bag?"
        description="This removes all items currently saved in your shopping bag."
        confirmLabel="Clear Bag"
        variant="danger"
      />
    </section>
  );
}
