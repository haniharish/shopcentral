import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { ROUTES } from '@/constants';
import { useCartStore, useUIStore } from '@/store';
import { formatCurrency } from '@/utils';
import { Button, Drawer } from '@/components/ui';
import { CartItem } from './CartItem';

export function CartDrawer() {
  const isOpen = useUIStore((state) => state.isCartDrawerOpen);
  const closeDrawer = useUIStore((state) => state.closeCartDrawer);
  const items = useCartStore((state) => state.items);
  const subtotal = useCartStore((state) => state.getSubtotal());
  const itemCount = useCartStore((state) => state.getItemCount());

  const footer =
    items.length > 0 ? (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--color-muted-text)]">Subtotal</span>
          <span className="text-lg font-semibold tabular-nums text-[var(--color-charcoal)]">
            {formatCurrency(subtotal)}
          </span>
        </div>
        <p className="text-[11px] text-[var(--color-muted-text)]">
          Shipping and promo discounts calculated at checkout.
        </p>
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Link to={ROUTES.CART} onClick={closeDrawer}>
            <Button variant="outline" fullWidth>
              View Bag
            </Button>
          </Link>
          <Link to={ROUTES.CHECKOUT} onClick={closeDrawer}>
            <Button variant="primary" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
              Checkout
            </Button>
          </Link>
        </div>
      </div>
    ) : undefined;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeDrawer}
      title="Shopping Bag"
      subtitle={`${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      side="right"
      size="md"
      footer={footer}
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-charcoal)]">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
            Your bag is empty
          </h3>
          <p className="mt-2 max-w-xs text-sm text-[var(--color-muted-text)]">
            Explore our six departments to add curated pieces to your shopping bag.
          </p>
          <Link to={ROUTES.SHOP} onClick={closeDrawer} className="mt-6">
            <Button variant="primary">Explore Catalog</Button>
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-border)]">
          {items.map((item) => (
            <CartItem key={item.id} item={item} compact onNavigate={closeDrawer} />
          ))}
        </div>
      )}
    </Drawer>
  );
}
