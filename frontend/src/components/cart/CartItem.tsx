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
          className="border border-[#1B0E0D]"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-tech text-[10px] font-bold text-[#61220F]">
              {item.product.categoryName}
            </p>
            <Link
              to={buildProductPath(item.product.slug)}
              onClick={onNavigate}
              className="mt-0.5 block truncate font-editorial text-base font-bold uppercase text-[#1B0E0D] hover:text-[#C72A09]"
            >
              {item.product.name}
            </Link>
            <p className="mt-0.5 font-mono text-xs text-[#594D4A] tabular-nums">
              {formatCurrency(item.unitPrice)} each
            </p>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Remove ${item.product.name} from bag`}
            className="p-1.5 text-[#594D4A] transition-colors hover:bg-[#1B0E0D] hover:text-[#31EF07] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center border border-[#1B0E0D] bg-white">
            <button
              type="button"
              onClick={() => handleQtyChange(item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.product.name}`}
              className="flex h-8 w-8 items-center justify-center text-[#1B0E0D] hover:bg-[#E3E2DE] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span
              className="w-8 text-center font-mono text-xs font-bold tabular-nums"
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
