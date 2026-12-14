import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import { ROUTES, buildOrderDetailPath } from '@/constants';
import type { Order } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { Badge, Button, EmptyState } from '@/components/ui';

export function OrderSuccessPage() {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  if (!order) {
    return (
      <section className="container-editorial py-16">
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="No recent order confirmation found"
          description="To inspect your confirmed orders, please visit your Order History or return to the storefront."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to={ROUTES.ORDERS}>
                <Button variant="primary">View My Orders</Button>
              </Link>
              <Link to={ROUTES.SHOP}>
                <Button variant="outline">Browse Catalog</Button>
              </Link>
            </div>
          }
        />
      </section>
    );
  }

  return (
    <section className="container-editorial py-12 lg:py-18">
      <div className="mx-auto max-w-2xl rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-7 sm:p-10 shadow-[var(--shadow-sm)]">
        <div className="flex items-center gap-3 text-[var(--color-success)]">
          <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.16em]">
            Order Confirmed
          </span>
        </div>

        <h1 className="mt-3 font-editorial text-3xl sm:text-4xl font-medium text-[var(--color-charcoal)]">
          Thank you, {order.customerName.split(' ')[0]}.
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted-text)]">
          Your order <span className="font-semibold text-[var(--color-charcoal)]">{order.orderNumber}</span>{' '}
          was recorded on {formatDate(order.createdAt)}.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)]/60 p-4 text-xs">
          <div>
            <span className="text-[var(--color-muted-text)]">Order Reference</span>
            <p className="mt-0.5 font-semibold text-[var(--color-charcoal)] tabular-nums">
              {order.orderNumber}
            </p>
          </div>
          <div>
            <span className="text-[var(--color-muted-text)]">Status</span>
            <div className="mt-0.5">
              <Badge variant="sage">{order.status}</Badge>
            </div>
          </div>
          <div>
            <span className="text-[var(--color-muted-text)]">Total Charged</span>
            <p className="mt-0.5 font-semibold text-[var(--color-charcoal)] tabular-nums">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-text)]">
            Order Items
          </h2>
          <ul className="mt-3 divide-y divide-[var(--color-border)]">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-[var(--color-charcoal)]">{item.productName}</p>
                  <p className="text-xs text-[var(--color-muted-text)] tabular-nums">
                    Qty {item.quantity} × {formatCurrency(item.unitPriceSnapshot)}
                  </p>
                </div>
                <span className="font-semibold tabular-nums text-[var(--color-charcoal)]">
                  {formatCurrency(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 border-t border-[var(--color-border)] pt-6 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-text)]">
            Shipping Destination
          </h2>
          <p className="mt-2 text-[var(--color-charcoal)]">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.addressLine1}
            {order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--color-border)] pt-6">
          <Link to={buildOrderDetailPath(order.id)}>
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              View Order Details
            </Button>
          </Link>
          <Link to={ROUTES.SHOP}>
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
