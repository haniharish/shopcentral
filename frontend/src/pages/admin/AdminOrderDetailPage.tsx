import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants';
import { adminKeys, useAdminOrderDetailQuery } from '@/hooks';
import { adminService } from '@/services/admin/adminService';
import { useUIStore } from '@/store';
import type { OrderStatus } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { Badge, Button, ConfirmDialog, EmptyState, Select, Skeleton } from '@/components/ui';
import { ProductImage } from '@/components/product';

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const notify = useUIStore((state) => state.notify);
  const { data: order, isLoading, isError } = useAdminOrderDetailQuery(id);

  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [updating, setUpdating] = useState(false);

  const handleConfirmUpdate = async () => {
    if (!order || !pendingStatus) return;
    setUpdating(true);
    try {
      await adminService.updateOrderStatus(order.id, pendingStatus);
      await queryClient.invalidateQueries({ queryKey: adminKeys.orderDetail(order.id) });
      await queryClient.invalidateQueries({ queryKey: adminKeys.orders });
      await queryClient.invalidateQueries({ queryKey: adminKeys.dashboard });
      await queryClient.invalidateQueries({ queryKey: adminKeys.inventory });
      notify('success', 'Status updated', `${order.orderNumber} updated to ${pendingStatus}.`);
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to update order status.';
      notify('error', 'Status update failed', msg);
    } finally {
      setUpdating(false);
      setPendingStatus(null);
    }
  };

  if (isLoading) return <Skeleton className="h-80 w-full" />;

  if (isError || !order) {
    return (
      <EmptyState
        title="Order not found"
        description="The requested order could not be loaded."
        action={
          <Link to={ROUTES.ADMIN_ORDERS}>
            <Button variant="primary">Back to Orders</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={ROUTES.ADMIN_ORDERS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted-text)] hover:text-[var(--color-charcoal)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Orders
          </Link>
          <h1 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)] tabular-nums">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-[var(--color-muted-text)]">
            Placed {formatDate(order.createdAt)} · Last updated {formatDate(order.updatedAt)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={order.status === 'DELIVERED' ? 'success' : 'sage'}>{order.status}</Badge>
          <div className="w-44">
            <Select
              aria-label="Update order status"
              value={order.status}
              onChange={(e) => {
                const next = e.target.value as OrderStatus;
                if (next !== order.status) setPendingStatus(next);
              }}
              options={ORDER_STATUSES.map((s) => ({ label: s, value: s }))}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5">
          <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
            Customer & Shipping
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-text)]">
            <span className="font-semibold text-[var(--color-charcoal)]">{order.customerName}</span>
            <br />
            {order.customerEmail}
            <br />
            {order.shippingAddress.phone}
            <br />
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

        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5">
          <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
            Financial Summary
          </h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-muted-text)]">Delivery</dt>
              <dd className="font-medium">{order.deliveryMethod}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-muted-text)]">Payment</dt>
              <dd className="font-medium">{order.paymentMethod.replace(/_/g, ' ')}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-muted-text)]">Subtotal</dt>
              <dd className="tabular-nums font-medium">{formatCurrency(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-muted-text)]">Shipping</dt>
              <dd className="tabular-nums font-medium">{formatCurrency(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5">
        <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
          Line Items
        </h2>
        <div className="mt-4 divide-y divide-[var(--color-border)]">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-3">
              <div className="w-12 shrink-0">
                <ProductImage
                  src={item.productImage}
                  alt={item.productName}
                  aspectClassName="aspect-square"
                  className="rounded-[var(--radius-xs)] border border-[var(--color-border)]"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[var(--color-charcoal)]">{item.productName}</p>
                <p className="text-xs text-[var(--color-muted-text)] tabular-nums">
                  {item.quantity} × {formatCurrency(item.unitPriceSnapshot)}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{formatCurrency(item.lineTotal)}</span>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingStatus)}
        onClose={() => setPendingStatus(null)}
        onConfirm={handleConfirmUpdate}
        title="Update order status?"
        description={`Change order ${order.orderNumber} status to ${pendingStatus ?? ''}?`}
        confirmLabel="Confirm Update"
        variant="primary"
        isLoading={updating}
      />
    </div>
  );
}
