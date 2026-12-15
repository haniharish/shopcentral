import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui';

export function NotFoundPage() {
  return (
    <section className="container-editorial py-24 text-center">
      <p className="font-tech text-xs font-bold text-[#C72A09]">
        ERROR // 404
      </p>
      <h1 className="mt-3 font-editorial text-5xl sm:text-7xl font-bold uppercase text-[#1B0E0D]">
        ROUTE NOT FOUND
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#594D4A]">
        The piece or editorial destination you are looking for may have moved or been archived.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to={ROUTES.HOME}>
          <Button variant="accent" leftIcon={<ArrowLeft className="h-4 w-4" />}>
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
