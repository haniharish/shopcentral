import { useState } from 'react';
import { cn } from '@/utils';

export interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
  editorial?: boolean;
}

export function ProductImage({
  src,
  alt,
  className,
  aspectClassName = 'aspect-[4/5]',
  priority = false,
  editorial = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[#DCDAD4]',
        aspectClassName,
        className,
      )}
    >
      {!src || hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#DCDAD4] p-4 text-center">
          <span className="font-editorial text-2xl font-bold uppercase text-[#1B0E0D]/40">SC</span>
          <span className="mt-1 font-tech text-[10px] text-[#594D4A]">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setHasError(true)}
          className={cn(
            'h-full w-full object-cover transition-all duration-300 ease-[var(--ease-editorial)] group-hover:scale-[1.05]',
            editorial && 'grayscale contrast-[1.08] group-hover:grayscale-0',
          )}
        />
      )}
    </div>
  );
}
