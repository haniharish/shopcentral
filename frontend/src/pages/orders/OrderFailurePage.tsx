import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui';

export function OrderFailurePage() {
  const location = useLocation();
  const state = location.state as { reason?: string; code?: string } | null;

  return (
    <section className="container-editorial py-16 lg:py-24">
      <div className="mx-auto max-w-lg border border-[#1B0E0D] bg-white p-8 sm:p-10 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-[#C72A09] bg-[#FBE9E5] text-[#C72A09]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-tech text-[10px] font-bold text-[#C72A09]">
          FULFILLMENT HALTED // NOT COMPLETED
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-bold uppercase text-[#1B0E0D]">
          ORDER COULD NOT FINALIZE
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-text)]">
          {state?.reason ||
            'An inventory or payment validation issue prevented order completion. No order was recorded.'}
        </p>
        {state?.code && (
          <p className="mt-2 text-xs font-mono text-[var(--color-subtle-text)]">
            Reference Code: {state.code}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={ROUTES.CHECKOUT}>
            <Button variant="primary" leftIcon={<RefreshCw className="h-4 w-4" />}>
              Return to Checkout
            </Button>
          </Link>
          <Link to={ROUTES.CART}>
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Review Bag
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
