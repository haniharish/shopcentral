import { useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { useAuthStore } from '@/store';
import { STORAGE_KEYS, APP_CONFIG } from '@/constants';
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

  useEffect(() => {
    // Hydrate mock session if in mock mode; real /auth/me verification is wired in auth service
    if (APP_CONFIG.useMockApi) {
      const savedUser = readStorage<User | null>(STORAGE_KEYS.MOCK_SESSION_USER, null);
      if (savedUser) {
        setUser(savedUser);
      } else {
        setInitialized(true);
      }
    } else {
      setInitialized(true);
    }
  }, [setUser, setInitialized]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </QueryClientProvider>
  );
}
