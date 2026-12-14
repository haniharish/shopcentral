import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { ROUTES, buildOrderDetailPath } from '@/constants';
import { useMyOrdersQuery } from '@/hooks';
import type { OrderStatus } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { AccountShell } from '@/components/account/AccountShell';
import { Badge, Button, EmptyState, Skeleton, type BadgeVariant } from '@/components/ui';

function getOrderStatusVariant(status: OrderStatus): BadgeVariant {
  switch (status) {
    case 'DELIVERED':
      return 'success';
    case 'SHIPPED':
    case 'CONFIRMED':
      return 'sage';
    case 'PROCESSING':
    case 'PENDING':
      return 'warning';
    case 'CANCELLED':
      return 'danger';
  }
}

export function OrderHistoryPage() {
  const { data: orders = [], isLoading, isError, refetch } = useMyOrdersQuery();

  return (
    <AccountShell
      title="My Orders"
      subtitle="Review past purchases, order references, and fulfillment status."
      breadcrumbs={[{ label: 'Account', to: ROUTES.ACCOUNT }, { label: 'My Orders' }]}
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : isError ? (
        <EmptyState
          title="Could not load order history"
          description="Please check your connection and try again."
          action={
            <Button variant="primary" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" aria-hidden="true" />}
          title="No orders placed yet"
          description="When you complete a purchase on ShopCentral, your order summary and tracking details will appear here."
          action={
            <Link to={ROUTES.SHOP}>
              <Button variant="primary">Explore Catalog</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
                <div>
                  <p className="text-xs text-[var(--color-muted-text)]">
                    Placed {formatDate(order.createdAt)}
                  </p>
                  <h2 className="mt-0.5 font-editorial text-xl font-medium text-[var(--color-charcoal)] tabular-nums">
                    {order.orderNumber}
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant={getOrderStatusVariant(order.status)}>{order.status}</Badge>
                  <span className="text-base font-semibold tabular-nums text-[var(--color-charcoal)]">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[var(--color-muted-text)]">
                  {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                </p>
                <Link to={buildOrderDetailPath(order.id)}>
                  <Button
                    variant="outline"
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    View Details
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </AccountShell>
  );
}
