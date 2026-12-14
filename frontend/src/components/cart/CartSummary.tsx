import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { APP_CONFIG, ROUTES } from '@/constants';
import { useCartStore } from '@/store';
import { formatCurrency } from '@/utils';
import { Button } from '@/components/ui';

export interface CartSummaryProps {
  showCheckoutCta?: boolean;
  onNavigate?: () => void;
}

export function CartSummary({ showCheckoutCta = true, onNavigate }: CartSummaryProps) {
  const subtotal = useCartStore((state) => state.getSubtotal());
  const shipping = useCartStore((state) => state.getShippingEstimate());
  const total = useCartStore((state) => state.getTotal());
  const itemCount = useCartStore((state) => state.getItemCount());

  const remainingForFreeShipping = Math.max(0, APP_CONFIG.freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / APP_CONFIG.freeShippingThreshold) * 100));

  return (
    <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-5">
      <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
        Order Summary
      </h2>

      {subtotal > 0 && (
        <div className="rounded-[var(--radius-sm)] bg-[var(--color-warm-ivory)]/75 p-3.5 text-xs">
          {remainingForFreeShipping === 0 ? (
            <p className="font-medium text-[var(--color-success)]">
              Your order qualifies for complimentary standard shipping.
            </p>
          ) : (
            <p className="text-[var(--color-charcoal)]">
              Add{' '}
              <span className="font-semibold tabular-nums">
                {formatCurrency(remainingForFreeShipping)}
              </span>{' '}
              more for complimentary standard shipping.
            </p>
          )}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
            <div
              className="h-full bg-[var(--color-terracotta)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <dl className="space-y-3 text-sm border-b border-[var(--color-border)] pb-4">
        <div className="flex items-center justify-between">
          <dt className="text-[var(--color-muted-text)]">Subtotal ({itemCount} items)</dt>
          <dd className="font-medium tabular-nums text-[var(--color-charcoal)]">
            {formatCurrency(subtotal)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[var(--color-muted-text)]">Estimated Shipping</dt>
          <dd className="font-medium tabular-nums text-[var(--color-charcoal)]">
            {subtotal === 0 ? '$0' : shipping === 0 ? 'Complimentary' : formatCurrency(shipping)}
          </dd>
        </div>
      </dl>

      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-charcoal)]">
          Estimated Total
        </span>
        <span className="font-editorial text-2xl font-semibold tabular-nums text-[var(--color-charcoal)]">
          {formatCurrency(total)}
        </span>
      </div>

      {showCheckoutCta && (
        <div className="space-y-2.5">
          <Link to={ROUTES.CHECKOUT} onClick={onNavigate} className="block">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={itemCount === 0}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Proceed to Checkout
            </Button>
          </Link>
          <Link to={ROUTES.SHOP} onClick={onNavigate} className="block">
            <Button variant="outline" size="md" fullWidth>
              Continue Shopping
            </Button>
          </Link>
        </div>
      )}

      <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--color-muted-text)]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-sage-deep)]" aria-hidden="true" />
        <span>Final item pricing and stock availability are verified by the server at checkout.</span>
      </p>
    </div>
  );
}
