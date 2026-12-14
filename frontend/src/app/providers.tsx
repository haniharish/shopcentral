import { useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { useAuthStore, useCartStore, useWishlistStore } from '@/store';
import { STORAGE_KEYS, APP_CONFIG } from '@/constants';
import { authService } from '@/services/auth/authService';
import type { User } from '@/types';
import { readStorage } from '@/utils';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 2,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const setUser = useAuthStore((state) => state.setUser);
  const setInitialized = useAuthStore((state) => state.setInitialized);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuth();
      useCartStore.getState().clearCart();
      useWishlistStore.getState().clearWishlist();
      queryClient.clear();
    };
    window.addEventListener('shopcentral:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('shopcentral:unauthorized', handleUnauthorized);
    };
  }, [clearAuth, queryClient]);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      if (APP_CONFIG.useMockApi) {
        const savedUser = readStorage<User | null>(STORAGE_KEYS.MOCK_SESSION_USER, null);
        if (active) {
          if (savedUser) {
            setUser(savedUser);
          } else {
            setInitialized(true);
          }
        }
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        if (active) {
          setUser(currentUser);
          await Promise.allSettled([
            useCartStore.getState().syncFromServer(),
            useWishlistStore.getState().syncFromServer(),
          ]);
        }
      } catch {
        if (active) setInitialized(true);
      }
    }

    void hydrateSession();
    return () => {
      active = false;
    };
  }, [setUser, setInitialized]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </QueryClientProvider>
  );
}
