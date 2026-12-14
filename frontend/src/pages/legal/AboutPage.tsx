import { Link } from 'react-router-dom';
import { ArrowRight, Layers, ShieldCheck, Compass } from 'lucide-react';
import { ROUTES } from '@/constants';
import { Breadcrumbs } from '@/components/navigation';
import { Button } from '@/components/ui';

const PILLARS = [
  {
    icon: Compass,
    title: 'Curated Selection',
    description:
      'Every piece in the ShopCentral catalog is chosen for tactile materials, quiet proportions, and everyday longevity across wardrobe, desk, and home.',
  },
  {
    icon: Layers,
    title: 'Modular Craftsmanship',
    description:
      'Designed as a layered Spring Boot and React commerce experience, pairing editorial presentation with clear inventory and order transparency.',
  },
  {
    icon: ShieldCheck,
    title: 'Dependable Checkout',
    description:
      'Built around authoritative server pricing, transparent stock verification, and clear order lifecycle tracking from cart to delivery.',
  },
];

export function AboutPage() {
  return (
    <section className="container-editorial py-12 lg:py-16">
      <Breadcrumbs items={[{ label: 'About ShopCentral' }]} />

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end border-b border-[var(--color-border)] pb-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-terracotta-text)]">
            Our Philosophy
          </p>
          <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium leading-[1.1] text-[var(--color-charcoal)]">
            Measured objects for contemporary living.
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="text-base leading-relaxed text-[var(--color-muted-text)]">
            ShopCentral brings together apparel, tactile electronics, home stoneware, and botanical
            essentials inside a calm, editorial retail experience.
          </p>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.title}
              className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-7"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-warm-ivory)] text-[var(--color-charcoal)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
                {pillar.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted-text)]">
                {pillar.description}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] bg-[var(--color-charcoal)] p-8 text-[var(--color-warm-ivory)]">
        <div>
          <h2 className="font-editorial text-2xl font-medium">Explore the current catalog</h2>
          <p className="mt-1 text-sm text-[var(--color-warm-ivory)]/75">
            Browse curated arrivals across six departments.
          </p>
        </div>
        <Link to={ROUTES.SHOP}>
          <Button variant="accent" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Visit Shop
          </Button>
        </Link>
      </div>
    </section>
  );
}
