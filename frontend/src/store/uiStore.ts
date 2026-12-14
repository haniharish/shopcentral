import { create } from 'zustand';
import type { Product, ToastMessage, ToastVariant } from '@/types';
import { STORAGE_KEYS } from '@/constants';
import { readStorage, writeStorage } from '@/utils';

interface UIState {
  isMobileMenuOpen: boolean;
  isCartDrawerOpen: boolean;
  isSearchOpen: boolean;
  isAnnouncementDismissed: boolean;
  quickViewProduct: Product | null;
  toasts: ToastMessage[];
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  dismissAnnouncement: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => string;
  removeToast: (id: string) => void;
  notify: (variant: ToastVariant, title: string, description?: string) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  isMobileMenuOpen: false,
  isCartDrawerOpen: false,
  isSearchOpen: false,
  isAnnouncementDismissed: readStorage<boolean>(STORAGE_KEYS.ANNOUNCEMENT_DISMISSED, false),
  quickViewProduct: null,
  toasts: [],

  openMobileMenu: () => set({ isMobileMenuOpen: true }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  openCartDrawer: () => set({ isCartDrawerOpen: true }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),

  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),

  dismissAnnouncement: () => {
    writeStorage(STORAGE_KEYS.ANNOUNCEMENT_DISMISSED, true);
    set({ isAnnouncementDismissed: true });
  },

  openQuickView: (product) => set({ quickViewProduct: product }),
  closeQuickView: () => set({ quickViewProduct: null }),

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const durationMs = toast.durationMs ?? 4000;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));

    if (durationMs > 0) {
      window.setTimeout(() => {
        get().removeToast(id);
      }, durationMs);
    }

    return id;
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((item) => item.id !== id),
    })),

  notify: (variant, title, description) => {
    get().addToast({ variant, title, description });
  },
}));
