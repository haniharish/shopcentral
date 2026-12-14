import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { Modal } from '@/components/ui';
import { cn } from '@/utils';
import { ProductImage } from './ProductImage';

export interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [''];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeImage = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="group relative overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
        <ProductImage
          src={activeImage}
          alt={productName}
          aspectClassName="aspect-[4/5]"
          priority
        />
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label={`Enlarge ${productName} image`}
          className="absolute bottom-3.5 right-3.5 inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/95 px-3 text-xs font-medium text-[var(--color-charcoal)] shadow-xs transition-colors hover:border-[var(--color-charcoal)] cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Enlarge</span>
        </button>
      </div>

      {safeImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1" role="list" aria-label="Product thumbnails">
          {safeImages.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1} of ${productName}`}
                aria-pressed={isSelected}
                className={cn(
                  'relative w-20 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border transition-all cursor-pointer',
                  isSelected
                    ? 'border-[var(--color-charcoal)] ring-1 ring-[var(--color-charcoal)]'
                    : 'border-[var(--color-border)] opacity-75 hover:opacity-100',
                )}
              >
                <ProductImage
                  src={img}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  aspectClassName="aspect-square"
                />
              </button>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        size="xl"
        title={productName}
      >
        <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
          <img
            src={activeImage}
            alt={`${productName} enlarged view`}
            className="max-h-[75vh] w-full object-contain bg-[var(--color-soft-neutral)]/40"
          />
        </div>
      </Modal>
    </div>
  );
}
