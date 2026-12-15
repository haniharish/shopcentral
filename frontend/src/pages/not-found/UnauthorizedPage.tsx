import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui';

export function UnauthorizedPage() {
  return (
    <section className="container-editorial py-24 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-[#1B0E0D] bg-white text-[#C72A09]">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="font-tech text-xs font-bold text-[#C72A09]">
        403 // ACCESS RESTRICTED
      </p>
      <h1 className="mt-3 font-editorial text-5xl font-bold uppercase text-[#1B0E0D]">
        AUTHORIZATION REQUIRED
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#594D4A]">
        Your current account does not carry administrator privileges for this console. Sign in with
        an authorized account or return to the storefront.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to={ROUTES.HOME}>
          <Button variant="accent" leftIcon={<ArrowLeft className="h-4 w-4" />}>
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
