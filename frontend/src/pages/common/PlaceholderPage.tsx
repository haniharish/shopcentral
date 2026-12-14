import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Breadcrumbs } from '@/components/navigation';
import { Button } from '@/components/ui';

interface PlaceholderPageProps {
  title: string;
  subtitle: string;
  section?: string;
}

export function PlaceholderPage({ title, subtitle, section }: PlaceholderPageProps) {
  return (
    <section className="container-editorial py-12 lg:py-16">
      <Breadcrumbs items={section ? [{ label: section }, { label: title }] : [{ label: title }]} />
      <div className="mt-8 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
          ShopCentral Architecture
        </p>
        <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[var(--color-charcoal)]">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-muted-text)]">
          {subtitle}
        </p>
        <div className="mt-6">
          <Link to={ROUTES.SHOP}>
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Explore Storefront
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
