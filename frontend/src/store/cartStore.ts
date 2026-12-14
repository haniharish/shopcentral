import { create } from 'zustand';
import { APP_CONFIG, STORAGE_KEYS } from '@/constants';
import type { CartItem, Product } from '@/types';
import { readStorage, writeStorage } from '@/utils';

interface PersistedCartEntry {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isSyncing: boolean;
  addItem: (product: Product, quantity?: number) => { added: boolean; reason?: string };
  updateQuantity: (itemId: string, quantity: number) => { updated: boolean; reason?: string };
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  replaceItems: (items: CartItem[]) => void;
  setSyncing: (syncing: boolean) => void;
  getSubtotal: () => number;
  getItemCount: () => number;
  getShippingEstimate: () => number;
  getTotal: () => number;
}

function hydrateCartItems(): CartItem[] {
  const saved = readStorage<PersistedCartEntry[]>(STORAGE_KEYS.CART, []);
  return saved
    .filter((entry) => entry && entry.product && entry.quantity > 0)
    .map((entry) => ({
      id: entry.id,
      productId: entry.productId,
      product: entry.product,
      quantity: Math.min(entry.quantity, Math.max(1, entry.product.stock)),
      unitPrice: entry.product.price,
      lineTotal: Number((entry.product.price * Math.min(entry.quantity, Math.max(1, entry.product.stock))).toFixed(2)),
    }));
}

function persistCartItems(items: CartItem[]): void {
  const payload: PersistedCartEntry[] = items.map((item) => ({
    id: item.id,
    productId: item.productId,
    product: item.product,
    quantity: item.quantity,
  }));
  writeStorage(STORAGE_KEYS.CART, payload);
}

export const useCartStore = create<CartState>((set, get) => ({
  items: hydrateCartItems(),
  isSyncing: false,

  addItem: (product, quantity = 1) => {
    if (product.stock <= 0) {
      return { added: false, reason: 'This item is currently out of stock.' };
    }
    if (quantity <= 0) {
      return { added: false, reason: 'Quantity must be at least 1.' };
    }

    const currentItems = get().items;
    const existing = currentItems.find((item) => item.productId === product.id);

    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > product.stock) {
        return {
          added: false,
          reason: `Only ${product.stock} units of ${product.name} are available.`,
        };
      }

      const updated = currentItems.map((item) =>
        item.productId === product.id
          ? {
              ...item,
              product,
              quantity: nextQty,
              unitPrice: product.price,
              lineTotal: Number((product.price * nextQty).toFixed(2)),
            }
          : item,
      );
      persistCartItems(updated);
      set({ items: updated });
      return { added: true };
    }

    if (quantity > product.stock) {
      return {
        added: false,
        reason: `Only ${product.stock} units of ${product.name} are available.`,
      };
    }

    const newItem: CartItem = {
      id: `cart-${product.id}`,
      productId: product.id,
      product,
      quantity,
      unitPrice: product.price,
      lineTotal: Number((product.price * quantity).toFixed(2)),
    };

    const nextItems = [...currentItems, newItem];
    persistCartItems(nextItems);
    set({ items: nextItems });
    return { added: true };
  },

  updateQuantity: (itemId, quantity) => {
    if (quantity <= 0) {
      return { updated: false, reason: 'Quantity must be greater than zero.' };
    }

    const currentItems = get().items;
    const target = currentItems.find((item) => item.id === itemId);
    if (!target) {
      return { updated: false, reason: 'Cart item not found.' };
    }

    if (quantity > target.product.stock) {
      return {
        updated: false,
        reason: `Maximum available stock (${target.product.stock}) reached.`,
      };
    }

    const nextItems = currentItems.map((item) =>
      item.id === itemId
        ? {
            ...item,
            quantity,
            lineTotal: Number((item.unitPrice * quantity).toFixed(2)),
          }
        : item,
    );
    persistCartItems(nextItems);
    set({ items: nextItems });
    return { updated: true };
  },

  removeItem: (itemId) => {
    const nextItems = get().items.filter((item) => item.id !== itemId);
    persistCartItems(nextItems);
    set({ items: nextItems });
  },

  clearCart: () => {
    persistCartItems([]);
    set({ items: [] });
  },

  replaceItems: (items) => {
    persistCartItems(items);
    set({ items });
  },

  setSyncing: (isSyncing) => set({ isSyncing }),

  getSubtotal: () =>
    Number(
      get()
        .items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
        .toFixed(2),
    ),

  getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

  getShippingEstimate: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= APP_CONFIG.freeShippingThreshold ? 0 : APP_CONFIG.standardShippingFee;
  },

  getTotal: () => Number((get().getSubtotal() + get().getShippingEstimate()).toFixed(2)),
}));
