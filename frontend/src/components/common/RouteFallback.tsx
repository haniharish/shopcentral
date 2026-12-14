import { Skeleton } from '@/components/ui';

export function RouteFallback() {
  return (
    <div className="container-editorial py-16" aria-busy="true" aria-label="Loading page">
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 pt-4">
          <Skeleton className="aspect-[4/5] w-full" />
          <Skeleton className="aspect-[4/5] w-full" />
          <Skeleton className="aspect-[4/5] w-full hidden lg:block" />
          <Skeleton className="aspect-[4/5] w-full hidden lg:block" />
        </div>
      </div>
    </div>
  );
}
