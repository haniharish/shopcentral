import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { createTestQueryClient } from './testHelpers';

export function TestWrapper({
  children,
  initialEntries = ['/'],
}: {
  children: ReactNode;
  initialEntries?: string[];
}) {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="always">
        <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export function RouteTestWrapper({
  path,
  element,
  initialEntry,
}: {
  path: string;
  element: ReactNode;
  initialEntry: string;
}) {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="always">
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path={path} element={element} />
          </Routes>
        </MemoryRouter>
      </MotionConfig>
    </QueryClientProvider>
  );
}
