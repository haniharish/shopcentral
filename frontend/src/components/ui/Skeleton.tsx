import type { HTMLAttributes } from 'react';
import { cn } from '@/utils';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: 'none' | 'sm' | 'md' | 'full';
}

export function Skeleton({ className, rounded = 'sm', ...props }: SkeletonProps) {
  const radiusClass =
    rounded === 'none'
      ? 'rounded-none'
      : rounded === 'md'
        ? 'rounded-[var(--radius-md)]'
        : rounded === 'full'
          ? 'rounded-full'
          : 'rounded-[var(--radius-sm)]';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse bg-[var(--color-soft-neutral)]',
        radiusClass,
        className,
      )}
      {...props}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="aspect-[4/5] w-full" />
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-12" />
      </div>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
}
