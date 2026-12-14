import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants';
import type { Product } from '@/types';
import { readStorage, writeStorage } from '@/utils';

interface WishlistState {
  items: Product[];
  addItem: (product: Product) => boolean;
  removeItem: (productId: string) => void;
  toggleItem: (product: Product) => 'added' | 'removed';
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  replaceItems: (items: Product[]) => void;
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
