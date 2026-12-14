import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_CONFIG, ROUTES } from '@/constants';
import { useUIStore } from '@/store';
import { formatCurrency } from '@/utils';

export function AnnouncementBar() {
  const isDismissed = useUIStore((state) => state.isAnnouncementDismissed);
  const dismiss = useUIStore((state) => state.dismissAnnouncement);

  if (isDismissed) return null;

  return (
    <div
      role="region"
      aria-label="Promotional announcement"
      className="relative bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)] border-b border-white/10"
    >
      <div className="container-editorial flex min-h-9 items-center justify-between gap-4 py-1.5 text-[11px] sm:text-xs tracking-[0.04em]">
        <div className="hidden sm:block text-[var(--color-warm-ivory)]/70">
          {APP_CONFIG.useMockApi ? 'Demo Storefront Mode' : 'Curated Contemporary Goods'}
        </div>

        <p className="mx-auto text-center font-medium">
          Complimentary standard shipping on orders over{' '}
          <span className="text-[var(--color-muted-gold)] tabular-nums">
            {formatCurrency(APP_CONFIG.freeShippingThreshold)}
          </span>
          {' · '}
          <Link
            to={ROUTES.SHOP}
            className="underline decoration-[var(--color-muted-gold)]/60 underline-offset-4 hover:text-[var(--color-muted-gold)] transition-colors"
          >
            Explore New Season
          </Link>
        </p>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="rounded-sm p-1 text-[var(--color-warm-ivory)]/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
