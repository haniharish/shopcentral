import { create } from 'zustand';
import { APP_CONFIG, STORAGE_KEYS } from '@/constants';
import { cartService } from '@/services/cart/cartService';
import { useAuthStore } from './authStore';
import type { Cart, CartItem, Product } from '@/types';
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
  serverSubtotal: number | null;
  serverShippingEstimate: number | null;
  serverTotal: number | null;
  addItem: (product: Product, quantity?: number) => { added: boolean; reason?: string };
  updateQuantity: (itemId: string, quantity: number) => { updated: boolean; reason?: string };
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  replaceItems: (items: CartItem[]) => void;
  applyServerCart: (cart: Cart) => void;
  syncFromServer: () => Promise<void>;
  mergeGuestCartAndSync: () => Promise<void>;
  addItemAsync: (product: Product, quantity?: number) => Promise<{ added: boolean; reason?: string }>;
  updateQuantityAsync: (
    itemId: string,
    quantity: number,
  ) => Promise<{ updated: boolean; reason?: string }>;
  removeItemAsync: (itemId: string) => Promise<{ removed: boolean; reason?: string }>;
  clearCartAsync: () => Promise<{ cleared: boolean; reason?: string }>;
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
    .map((entry) => {
      const clampedQty = Math.min(entry.quantity, Math.max(1, entry.product.stock));
      return {
        id: entry.id,
        productId: entry.productId,
        product: entry.product,
        quantity: clampedQty,
        unitPrice: entry.product.price,
        lineTotal: Number((entry.product.price * clampedQty).toFixed(2)),
      };
    });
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

function extractErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null && 'message' in err) {
    return String((err as { message: string }).message);
  }
  return fallback;
}

function shouldUseServerCart(): boolean {
  return !APP_CONFIG.useMockApi && useAuthStore.getState().isAuthenticated;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: hydrateCartItems(),
  isSyncing: false,
  serverSubtotal: null,
  serverShippingEstimate: null,
  serverTotal: null,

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
      set({
        items: updated,
        serverSubtotal: null,
        serverShippingEstimate: null,
        serverTotal: null,
      });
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
    set({
      items: nextItems,
      serverSubtotal: null,
      serverShippingEstimate: null,
      serverTotal: null,
    });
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
    set({
      items: nextItems,
      serverSubtotal: null,
      serverShippingEstimate: null,
      serverTotal: null,
    });
    return { updated: true };
  },

  removeItem: (itemId) => {
    const nextItems = get().items.filter((item) => item.id !== itemId);
    persistCartItems(nextItems);
    set({
      items: nextItems,
      serverSubtotal: null,
      serverShippingEstimate: null,
      serverTotal: null,
    });
  },

  clearCart: () => {
    persistCartItems([]);
    set({
      items: [],
      serverSubtotal: null,
      serverShippingEstimate: null,
      serverTotal: null,
    });
  },

  replaceItems: (items) => {
    persistCartItems(items);
    set({
      items,
      serverSubtotal: null,
      serverShippingEstimate: null,
      serverTotal: null,
    });
  },

  applyServerCart: (cart) => {
    persistCartItems(cart.items);
    set({
      items: cart.items,
      serverSubtotal: cart.subtotal,
      serverShippingEstimate: cart.shippingEstimate,
      serverTotal: cart.total,
      isSyncing: false,
    });
  },

  syncFromServer: async () => {
    if (!shouldUseServerCart()) return;
    set({ isSyncing: true });
    try {
      const serverCart = await cartService.getCart();
      get().applyServerCart(serverCart);
    } finally {
      set({ isSyncing: false });
    }
  },

  mergeGuestCartAndSync: async () => {
    if (!shouldUseServerCart()) return;
    const guestItems = get().items.filter((item) => item.id.startsWith('cart-'));
    set({ isSyncing: true });
    try {
      for (const entry of guestItems) {
        try {
          await cartService.addItem({ productId: entry.productId, quantity: entry.quantity });
        } catch {
          // Skip guest entries that exceed current server stock or were deactivated
        }
      }
      const merged = await cartService.getCart();
      get().applyServerCart(merged);
    } finally {
      set({ isSyncing: false });
    }
  },

  addItemAsync: async (product, quantity = 1) => {
    if (!shouldUseServerCart()) {
      return get().addItem(product, quantity);
    }
    set({ isSyncing: true });
    try {
      const updatedCart = await cartService.addItem({ productId: product.id, quantity });
      get().applyServerCart(updatedCart);
      return { added: true };
    } catch (err) {
      set({ isSyncing: false });
      return {
        added: false,
        reason: extractErrorMessage(err, 'Unable to add item to your bag.'),
      };
    }
  },

  updateQuantityAsync: async (itemId, quantity) => {
    if (!shouldUseServerCart()) {
      return get().updateQuantity(itemId, quantity);
    }
    set({ isSyncing: true });
    try {
      const updatedCart = await cartService.updateItem({ itemId, quantity });
      get().applyServerCart(updatedCart);
      return { updated: true };
    } catch (err) {
      set({ isSyncing: false });
      return {
        updated: false,
        reason: extractErrorMessage(err, 'Unable to update item quantity.'),
      };
    }
  },

  removeItemAsync: async (itemId) => {
    if (!shouldUseServerCart()) {
      get().removeItem(itemId);
      return { removed: true };
    }
    set({ isSyncing: true });
    try {
      const updatedCart = await cartService.removeItem(itemId);
      get().applyServerCart(updatedCart);
      return { removed: true };
    } catch (err) {
      set({ isSyncing: false });
      return {
        removed: false,
        reason: extractErrorMessage(err, 'Unable to remove item from your bag.'),
      };
    }
  },

  clearCartAsync: async () => {
    if (!shouldUseServerCart()) {
      get().clearCart();
      return { cleared: true };
    }
    set({ isSyncing: true });
    try {
      const emptyCart = await cartService.clearCart();
      get().applyServerCart(emptyCart);
      return { cleared: true };
    } catch (err) {
      set({ isSyncing: false });
      return {
        cleared: false,
        reason: extractErrorMessage(err, 'Unable to clear your bag.'),
      };
    }
  },

  setSyncing: (isSyncing) => set({ isSyncing }),

  getSubtotal: () => {
    const serverSubtotal = get().serverSubtotal;
    if (serverSubtotal !== null) return serverSubtotal;
    return Number(
      get()
        .items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
        .toFixed(2),
    );
  },

  getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

  getShippingEstimate: () => {
    const serverShipping = get().serverShippingEstimate;
    if (serverShipping !== null) return serverShipping;
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= APP_CONFIG.freeShippingThreshold ? 0 : APP_CONFIG.standardShippingFee;
  },

  getTotal: () => {
    const serverTotal = get().serverTotal;
    if (serverTotal !== null) return serverTotal;
    return Number((get().getSubtotal() + get().getShippingEstimate()).toFixed(2));
  },
}));
