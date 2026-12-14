import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui';

export function NotFoundPage() {
  return (
    <section className="container-editorial py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-terracotta-text)]">
        Error 404
      </p>
      <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium text-[var(--color-charcoal)]">
        This page could not be found
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--color-muted-text)]">
        The piece or editorial destination you are looking for may have moved or been archived.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to={ROUTES.HOME}>
          <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back to Home
          </Button>
        </Link>
        <Link to={ROUTES.SHOP}>
          <Button variant="outline">Browse Catalog</Button>
        </Link>
      </div>
    </section>
  );
}
