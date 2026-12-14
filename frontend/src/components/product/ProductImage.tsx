import { useState } from 'react';
import { cn } from '@/utils';

export interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  className,
  aspectClassName = 'aspect-[4/5]',
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[var(--color-soft-neutral)]',
        aspectClassName,
        className,
      )}
    >
      {!src || hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--color-soft-neutral)] p-4 text-center">
          <span className="font-editorial text-2xl text-[var(--color-charcoal)]/40">SC</span>
          <span className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted-text)]">
            {alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
        />
      )}
    </div>
  );
}
