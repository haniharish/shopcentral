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

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end border-b border-[#1B0E0D] pb-12">
        <div className="lg:col-span-7">
          <p className="font-tech text-[10px] font-bold text-[#C72A09]">
            PHILOSOPHY // SEASON 04
          </p>
          <h1 className="mt-3 font-editorial text-5xl sm:text-7xl font-bold uppercase leading-[0.88] text-[#1B0E0D]">
            MEASURED OBJECTS.
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="text-base leading-relaxed text-[#594D4A]">
            ShopCentral brings together tailoring, tactile electronics, home stoneware, and botanical
            essentials inside a brutalist editorial retail house.
          </p>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.title}
              className="border border-[#1B0E0D] bg-white p-7 transition-colors duration-300 hover:border-[#C72A09]"
            >
              <div className="flex h-11 w-11 items-center justify-center border border-[#1B0E0D] bg-[#E3E2DE] text-[#1B0E0D]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">
                {pillar.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#594D4A]">
                {pillar.description}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border border-[#1B0E0D] bg-[#1B0E0D] p-8 text-[#E3E2DE]">
        <div>
          <h2 className="font-editorial text-3xl font-bold uppercase">EXPLORE THE CATALOG</h2>
          <p className="mt-1 font-tech text-[11px] text-[#E3E2DE]/75">
            SIX DEPARTMENTS // ARCHIVE READY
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
