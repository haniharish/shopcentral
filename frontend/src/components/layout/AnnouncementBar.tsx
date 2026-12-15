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
      className="relative bg-[#1B0E0D] text-[#E3E2DE] border-b border-[#D9D9D9]/20"
    >
      <div className="container-editorial flex min-h-9 items-center justify-between gap-4 py-1.5 text-[11px] font-tech">
        <div className="hidden sm:flex items-center gap-2 text-[#E3E2DE]/70">
          <span className="inline-block h-1.5 w-1.5 bg-[#31EF07]" aria-hidden="true" />
          <span>{APP_CONFIG.useMockApi ? 'S04 · DEMO MODE' : 'SEASON 04 · ARCHIVE DISPATCH'}</span>
        </div>

        <p className="mx-auto text-center tracking-[0.12em]">
          COMPLIMENTARY DELIVERY OVER{' '}
          <span className="text-[#31EF07] font-bold tabular-nums">
            {formatCurrency(APP_CONFIG.freeShippingThreshold)}
          </span>
          {' // '}
          <Link to={ROUTES.SHOP} className="brutal-link text-[#E3E2DE] hover:text-[#31EF07]">
            EXPLORE CATALOG
          </Link>
        </p>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="p-1 text-[#E3E2DE]/70 transition-colors hover:text-[#31EF07] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
