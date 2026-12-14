import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui';

export function UnauthorizedPage() {
  return (
    <section className="container-editorial py-24 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-danger)]">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-muted-text)]">
        Access Restricted
      </p>
      <h1 className="mt-3 font-editorial text-4xl font-medium text-[var(--color-charcoal)]">
        Authorization Required
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--color-muted-text)]">
        Your current account does not carry administrator privileges for this console. Sign in with
        an authorized account or return to the storefront.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to={ROUTES.HOME}>
          <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Return to Storefront
          </Button>
        </Link>
        <Link to={ROUTES.LOGIN}>
          <Button variant="outline">Switch Account</Button>
        </Link>
      </div>
    </section>
  );
}
