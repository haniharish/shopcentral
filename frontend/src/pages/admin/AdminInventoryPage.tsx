import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Sliders } from 'lucide-react';
import { adminKeys, productKeys, useAdminInventoryQuery } from '@/hooks';
import { adminService } from '@/services/admin/adminService';
import { useAuthStore, useUIStore } from '@/store';
import type { InventoryRecord } from '@/types';
import { formatDate } from '@/utils';
import { Badge, Button, Input, Modal, Skeleton } from '@/components/ui';

export function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const notify = useUIStore((state) => state.notify);
  const { data, isLoading } = useAdminInventoryQuery();

  const [selectedRecord, setSelectedRecord] = useState<InventoryRecord | null>(null);
  const [newStock, setNewStock] = useState('0');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const records = data?.records ?? [];
  const logs = data?.logs ?? [];
  const lowStockCount = records.filter((r) => r.status !== 'IN_STOCK').length;

  const openAdjustModal = (record: InventoryRecord) => {
    setSelectedRecord(record);
    setNewStock(String(record.currentStock));
    setReason('');
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    const parsed = Number(newStock);
    if (Number.isNaN(parsed) || parsed < 0) {
      notify('warning', 'Invalid quantity', 'Stock quantity must be zero or positive.');
      return;
    }

    setSaving(true);
    try {
      await adminService.adjustInventory(
        selectedRecord.productId,
        parsed,
        reason,
        user?.fullName ?? 'Admin',
      );
      await queryClient.invalidateQueries({ queryKey: adminKeys.inventory });
      await queryClient.invalidateQueries({ queryKey: adminKeys.products });
      await queryClient.invalidateQueries({ queryKey: adminKeys.dashboard });
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      notify(
        'success',
        'Stock updated',
        `${selectedRecord.productName} stock set to ${Math.floor(parsed)} units.`,
      );
      setSelectedRecord(null);
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to update stock.';
      notify('error', 'Inventory update failed', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            Stock Control
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Inventory
          </h1>
        </div>
        {lowStockCount > 0 && (
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-warning)]/40 bg-[var(--color-warning-bg)] px-3.5 py-2 text-xs font-medium text-[var(--color-warning)]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>{lowStockCount} SKU(s) require restock attention</span>
          </div>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-warm-ivory)]/50 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">On Hand</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {records.map((rec) => (
                <tr key={rec.productId}>
                  <td className="px-4 py-3 font-medium text-[var(--color-charcoal)]">
                    {rec.productName}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-[var(--color-muted-text)]">
                    {rec.sku}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-muted-text)]">
                    {rec.categoryName}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{rec.currentStock}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        rec.status === 'OUT_OF_STOCK'
                          ? 'danger'
                          : rec.status === 'LOW_STOCK'
                            ? 'warning'
                            : 'success'
                      }
                    >
                      {rec.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openAdjustModal(rec)}
                      leftIcon={<Sliders className="h-3.5 w-3.5" />}
                    >
                      Update Stock
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Adjustment History */}
      <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
          Inventory Adjustment History
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Change</th>
                <th className="py-2.5 pr-4">Reason</th>
                <th className="py-2.5">Updated By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {logs.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3 pr-4 text-xs text-[var(--color-muted-text)]">
                    {formatDate(entry.createdAt)}
                  </td>
                  <td className="py-3 pr-4 font-medium text-[var(--color-charcoal)]">
                    {entry.productName}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    <span className="text-[var(--color-muted-text)]">{entry.previousStock} → </span>
                    <span className="font-semibold text-[var(--color-charcoal)]">
                      {entry.newStock}
                    </span>
                    <span
                      className={`ml-2 text-xs font-semibold ${
                        entry.delta >= 0 ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
                      }`}
                    >
                      ({entry.delta >= 0 ? `+${entry.delta}` : entry.delta})
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[var(--color-muted-text)]">
                    {entry.reason}
                  </td>
                  <td className="py-3 text-xs font-medium text-[var(--color-charcoal)]">
                    {entry.updatedBy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={`Adjust Stock — ${selectedRecord?.productName ?? ''}`}
        size="sm"
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <Input
            label="New Stock Quantity"
            type="number"
            min={0}
            required
            value={newStock}
            onChange={(e) => setNewStock(e.target.value)}
          />
          <Input
            label="Adjustment Reason"
            placeholder="e.g. Supplier restock or cycle count"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setSelectedRecord(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={saving}>
              Save Stock
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
