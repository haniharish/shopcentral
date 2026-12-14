import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { ROUTES, buildProductPath } from '@/constants';
import { orderKeys, productKeys, useOrderDetailQuery } from '@/hooks';
import { orderService } from '@/services/order/orderService';
import { useAuthStore, useUIStore } from '@/store';
import { formatCurrency, formatDate } from '@/utils';
import { AccountShell } from '@/components/account/AccountShell';
import { Badge, Button, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui';
import { ProductImage } from '@/components/product';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const notify = useUIStore((state) => state.notify);
  const { data: order, isLoading, isError } = useOrderDetailQuery(id);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const canCancel =
    order !== undefined &&
    (order.status === 'PENDING' || order.status === 'CONFIRMED' || order.status === 'PROCESSING');

  const handleCancelOrder = async () => {
    if (!order || !user) return;
    setCancelling(true);
    try {
      await orderService.cancelOrder(order.id, user.id);
      await queryClient.invalidateQueries({ queryKey: orderKeys.detail(order.id, user.id) });
      await queryClient.invalidateQueries({ queryKey: orderKeys.myOrders(user.id) });
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      notify('info', 'Order cancelled', `${order.orderNumber} has been cancelled and stock restored.`);
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to cancel this order.';
      notify('error', 'Cancellation failed', msg);
    } finally {
      setCancelling(false);
      setConfirmCancelOpen(false);
    }
  };

  return (
    <AccountShell
      title={order ? `Order ${order.orderNumber}` : 'Order Details'}
      subtitle={order ? `Placed on ${formatDate(order.createdAt)}` : undefined}
      breadcrumbs={[
        { label: 'Account', to: ROUTES.ACCOUNT },
        { label: 'My Orders', to: ROUTES.ORDERS },
        { label: order?.orderNumber ?? 'Details' },
      ]}
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : isError || !order ? (
        <EmptyState
          title="Order not found"
          description="We could not locate this order under your account."
          action={
            <Link to={ROUTES.ORDERS}>
              <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to My Orders
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div>
                <span className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                  Status
                </span>
                <div className="mt-1">
                  <Badge variant={order.status === 'DELIVERED' ? 'success' : 'sage'}>
                    {order.status}
                  </Badge>
                </div>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                  Delivery
                </span>
                <p className="mt-1 font-medium text-[var(--color-charcoal)]">
                  {order.deliveryMethod}
                </p>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                  Payment
                </span>
                <p className="mt-1 font-medium text-[var(--color-charcoal)]">
                  {order.paymentMethod.replace(/_/g, ' ')}
                  {order.paymentStatus ? ` · ${order.paymentStatus}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canCancel && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmCancelOpen(true)}
                >
                  Cancel Order
                </Button>
              )}
              <Link to={ROUTES.ORDERS}>
                <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                  All Orders
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
            <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
              Items Ordered
            </h2>
            <div className="mt-4 divide-y divide-[var(--color-border)]">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-4">
                  <Link to={buildProductPath(item.productSlug)} className="w-16 shrink-0">
                    <ProductImage
                      src={item.productImage}
                      alt={item.productName}
                      aspectClassName="aspect-[4/5]"
                      className="rounded-[var(--radius-xs)] border border-[var(--color-border)]"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={buildProductPath(item.productSlug)}
                      className="font-editorial text-lg font-medium text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[var(--color-muted-text)] tabular-nums">
                      Qty {item.quantity} × {formatCurrency(item.unitPriceSnapshot)} (price
                      snapshot)
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-[var(--color-charcoal)]">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
              <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                Shipping Address
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-text)]">
                <span className="font-medium text-[var(--color-charcoal)]">
                  {order.shippingAddress.fullName}
                </span>
                <br />
                {order.shippingAddress.addressLine1}
                {order.shippingAddress.addressLine2
                  ? `, ${order.shippingAddress.addressLine2}`
                  : ''}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
                <br />
                {order.shippingAddress.country}
                <br />
                {order.shippingAddress.phone}
              </p>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
              <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                Payment Summary
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--color-muted-text)]">Subtotal</dt>
                  <dd className="tabular-nums font-medium">{formatCurrency(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-muted-text)]">Shipping</dt>
                  <dd className="tabular-nums font-medium">
                    {order.shippingFee === 0 ? 'Complimentary' : formatCurrency(order.shippingFee)}
                  </dd>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-[var(--color-success)]">
                    <dt>Discount</dt>
                    <dd className="tabular-nums font-medium">
                      -{formatCurrency(order.discountAmount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-charcoal)]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          void handleCancelOrder();
        }}
        title="Cancel this order?"
        description={
          order
            ? `Order ${order.orderNumber} will be cancelled and reserved inventory will be restored.`
            : 'This order will be cancelled.'
        }
        confirmLabel="Cancel Order"
        variant="danger"
        isLoading={cancelling}
      />
    </AccountShell>
  );
}
