import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { buildProductPath } from '@/constants';
import { useCartStore, useUIStore } from '@/store';
import type { CartItem as CartItemType } from '@/types';
import { formatCurrency } from '@/utils';
import { ProductImage } from '@/components/product';

export interface CartItemProps {
  item: CartItemType;
  compact?: boolean;
  onNavigate?: () => void;
}

export function CartItem({ item, compact = false, onNavigate }: CartItemProps) {
  const updateQuantityAsync = useCartStore((state) => state.updateQuantityAsync);
  const removeItemAsync = useCartStore((state) => state.removeItemAsync);
  const notify = useUIStore((state) => state.notify);

  const handleQtyChange = async (nextQty: number) => {
    if (nextQty <= 0) {
      const removed = await removeItemAsync(item.id);
      if (removed.removed) {
        notify('info', 'Removed from bag', `${item.product.name} removed.`);
      } else if (removed.reason) {
        notify('error', 'Unable to remove item', removed.reason);
      }
      return;
    }
    const res = await updateQuantityAsync(item.id, nextQty);
    if (!res.updated && res.reason) {
      notify('warning', 'Unable to update quantity', res.reason);
    }
  };

  const handleRemove = async () => {
    const res = await removeItemAsync(item.id);
    if (res.removed) {
      notify('info', 'Removed from bag', `${item.product.name} removed.`);
    } else if (res.reason) {
      notify('error', 'Unable to remove item', res.reason);
    }
  };

  return (
    <div className="flex gap-4 py-4">
      <Link
        to={buildProductPath(item.product.slug)}
        onClick={onNavigate}
        className={compact ? 'w-20 shrink-0' : 'w-24 sm:w-28 shrink-0'}
      >
        <ProductImage
          src={item.product.images[0]}
          alt={item.product.name}
          aspectClassName="aspect-[4/5]"
          className="rounded-[var(--radius-xs)] border border-[var(--color-border)]"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted-text)]">
              {item.product.categoryName}
            </p>
            <Link
              to={buildProductPath(item.product.slug)}
              onClick={onNavigate}
              className="mt-0.5 block truncate font-editorial text-base font-medium text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]"
            >
              {item.product.name}
            </Link>
            <p className="mt-0.5 text-xs text-[var(--color-muted-text)] tabular-nums">
              {formatCurrency(item.unitPrice)} each
            </p>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Remove ${item.product.name} from bag`}
            className="rounded-[var(--radius-xs)] p-1.5 text-[var(--color-muted-text)] transition-colors hover:bg-[var(--color-soft-neutral)] hover:text-[var(--color-danger)] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
            <button
              type="button"
              onClick={() => handleQtyChange(item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.product.name}`}
              className="flex h-8 w-8 items-center justify-center text-[var(--color-charcoal)] hover:bg-[var(--color-warm-ivory)] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span
              className="w-8 text-center text-xs font-semibold tabular-nums"
              aria-label={`Quantity ${item.quantity}`}
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => handleQtyChange(item.quantity + 1)}
              disabled={item.quantity >= item.product.stock}
              aria-label={`Increase quantity of ${item.product.name}`}
              className="flex h-8 w-8 items-center justify-center text-[var(--color-charcoal)] hover:bg-[var(--color-warm-ivory)] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="text-sm font-semibold tabular-nums text-[var(--color-charcoal)]">
            {formatCurrency(item.unitPrice * item.quantity)}
          </p>
        </div>
      </div>
    </div>
  );
}
