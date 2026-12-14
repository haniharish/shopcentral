import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Eye } from 'lucide-react';
import { buildAdminOrderDetailPath } from '@/constants';
import { adminKeys, useAdminOrdersQuery } from '@/hooks';
import { adminService } from '@/services/admin/adminService';
import { useUIStore } from '@/store';
import type { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { Badge, ConfirmDialog, EmptyState, Select, Skeleton } from '@/components/ui';

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const notify = useUIStore((state) => state.notify);
  const { data: orders = [], isLoading } = useAdminOrdersQuery();

  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [pendingUpdate, setPendingUpdate] = useState<{
    order: Order;
    nextStatus: OrderStatus;
  } | null>(null);
  const [updating, setUpdating] = useState(false);

  const filtered = useMemo(
    () =>
      statusFilter === 'ALL'
        ? orders
        : orders.filter((order) => order.status === statusFilter),
    [orders, statusFilter],
  );

  const handleConfirmStatusUpdate = async () => {
    if (!pendingUpdate) return;
    setUpdating(true);
    try {
      await adminService.updateOrderStatus(pendingUpdate.order.id, pendingUpdate.nextStatus);
      await queryClient.invalidateQueries({ queryKey: adminKeys.orders });
      await queryClient.invalidateQueries({ queryKey: adminKeys.dashboard });
      await queryClient.invalidateQueries({ queryKey: adminKeys.inventory });
      notify(
        'success',
        'Order status updated',
        `${pendingUpdate.order.orderNumber} is now ${pendingUpdate.nextStatus}.`,
      );
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to update order status.';
      notify('error', 'Status update failed', msg);
    } finally {
      setUpdating(false);
      setPendingUpdate(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            Fulfillment
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Orders
          </h1>
        </div>

        <div className="w-56">
          <Select
            aria-label="Filter orders by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
            options={[
              { label: 'All Statuses', value: 'ALL' },
              ...ORDER_STATUSES.map((s) => ({ label: s, value: s })),
            ]}
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching orders"
          description="Orders placed by customers will appear here for fulfillment review."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-warm-ivory)]/50 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-semibold tabular-nums text-[var(--color-charcoal)]">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--color-charcoal)]">{order.customerName}</p>
                    <p className="text-xs text-[var(--color-muted-text)]">{order.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-muted-text)]">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={order.status === 'DELIVERED' ? 'success' : order.status === 'CANCELLED' ? 'danger' : 'sage'}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 w-44">
                    <Select
                      aria-label={`Change status for ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) => {
                        const next = e.target.value as OrderStatus;
                        if (next !== order.status) {
                          setPendingUpdate({ order, nextStatus: next });
                        }
                      }}
                      options={ORDER_STATUSES.map((s) => ({ label: s, value: s }))}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={buildAdminOrderDetailPath(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingUpdate)}
        onClose={() => setPendingUpdate(null)}
        onConfirm={handleConfirmStatusUpdate}
        title="Confirm order status change"
        description={`Update order ${pendingUpdate?.order.orderNumber ?? ''} from ${pendingUpdate?.order.status ?? ''} to ${pendingUpdate?.nextStatus ?? ''}?`}
        confirmLabel="Update Status"
        variant="primary"
        isLoading={updating}
      />
    </div>
  );
}
