import { create } from 'zustand';
import { APP_CONFIG, STORAGE_KEYS } from '@/constants';
import { wishlistService } from '@/services/wishlist/wishlistService';
import { useAuthStore } from './authStore';
import type { Product } from '@/types';
import { readStorage, writeStorage } from '@/utils';

interface WishlistState {
  items: Product[];
  addItem: (product: Product) => boolean;
  removeItem: (productId: string) => void;
  toggleItem: (product: Product) => 'added' | 'removed';
  syncFromServer: () => Promise<void>;
  toggleItemAsync: (product: Product) => Promise<'added' | 'removed'>;
  removeItemAsync: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  replaceItems: (items: Product[]) => void;
}

function shouldUseServerWishlist(): boolean {
  return !APP_CONFIG.useMockApi && useAuthStore.getState().isAuthenticated;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: readStorage<Product[]>(STORAGE_KEYS.WISHLIST, []),

  addItem: (product) => {
    if (get().items.some((item) => item.id === product.id)) {
      return false;
    }
    const next = [product, ...get().items];
    writeStorage(STORAGE_KEYS.WISHLIST, next);
    set({ items: next });
    return true;
  },

  removeItem: (productId) => {
    const next = get().items.filter((item) => item.id !== productId);
    writeStorage(STORAGE_KEYS.WISHLIST, next);
    set({ items: next });
  },

  toggleItem: (product) => {
    const exists = get().items.some((item) => item.id === product.id);
    if (exists) {
      get().removeItem(product.id);
      return 'removed';
    }
    get().addItem(product);
    return 'added';
  },

  syncFromServer: async () => {
    if (!shouldUseServerWishlist()) return;
    const serverItems = await wishlistService.getWishlist();
    get().replaceItems(serverItems);
  },

  toggleItemAsync: async (product) => {
    if (!shouldUseServerWishlist()) {
      return get().toggleItem(product);
    }
    const exists = get().items.some((item) => item.id === product.id);
    const updated = exists
      ? await wishlistService.removeItem(product.id)
      : await wishlistService.addItem(product.id);
    get().replaceItems(updated);
    return exists ? 'removed' : 'added';
  },

  removeItemAsync: async (productId) => {
    if (!shouldUseServerWishlist()) {
      get().removeItem(productId);
      return;
    }
    const updated = await wishlistService.removeItem(productId);
    get().replaceItems(updated);
  },

  isInWishlist: (productId) => get().items.some((item) => item.id === productId),

  clearWishlist: () => {
    writeStorage(STORAGE_KEYS.WISHLIST, []);
    set({ items: [] });
  },

  replaceItems: (items) => {
    const deduped = items.filter(
      (item, index, arr) => arr.findIndex((candidate) => candidate.id === item.id) === index,
    );
    writeStorage(STORAGE_KEYS.WISHLIST, deduped);
    set({ items: deduped });
  },
}));
