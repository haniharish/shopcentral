import { QueryClient } from '@tanstack/react-query';
import { useAuthStore, useCartStore, useUIStore, useWishlistStore } from '@/store';

export function resetAllStores() {
  window.localStorage.clear();
  window.sessionStorage.clear();
  useCartStore.setState({ items: [], isSyncing: false });
  useWishlistStore.setState({ items: [] });
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: true,
  });
  useUIStore.setState({
    isMobileMenuOpen: false,
    isCartDrawerOpen: false,
    isSearchOpen: false,
    isAnnouncementDismissed: false,
    quickViewProduct: null,
    toasts: [],
  });
}

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}
