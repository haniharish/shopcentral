import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/constants';
import { useProductsQuery } from '@/hooks';
import { Breadcrumbs } from '@/components/navigation';
import { Button } from '@/components/ui';
import { ProductGrid } from '@/components/product';

const WINTER_CAPSULE_SLUGS = new Set([
  'atelier-double-faced-wool-overcoat',
  'belgian-heavyweight-flax-throw',
  'kyoto-matte-stoneware-carafe',
  'vetiver-neroli-facial-serum',
]);

const STUDIO_DESK_SLUGS = new Set([
  'aether-reference-wireless-headphones',
  'monolith-compact-acoustic-speaker',
  'meridian-38mm-mechanical-field-watch',
  'machined-solid-brass-pen-journal',
]);

export function CollectionsPage() {
  const { data, isLoading } = useProductsQuery({ pageSize: 24 });
  const products = data?.items ?? [];

  const winterMatched = products.filter((p) => WINTER_CAPSULE_SLUGS.has(p.slug));
  const studioMatched = products.filter((p) => STUDIO_DESK_SLUGS.has(p.slug));

  const winterEdit = winterMatched.length > 0 ? winterMatched : products.slice(0, 4);
  const studioDeskEdit = studioMatched.length > 0 ? studioMatched : products.slice(4, 8);

  return (
    <section className="container-editorial py-10 lg:py-16 space-y-16">
      <div>
        <Breadcrumbs items={[{ label: 'Collections' }]} />
        <div className="mt-6 flex flex-col gap-4 border-b border-[var(--color-border)] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
              Curated Pairings
            </p>
            <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium text-[var(--color-charcoal)]">
              Seasonal Collections
            </h1>
            <p className="mt-3 text-base text-[var(--color-muted-text)]">
              Cross-department edits assembled around texture, utility, and calm everyday rituals.
            </p>
          </div>
          <Link to={ROUTES.SHOP}>
            <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
              View Full Catalog
            </Button>
          </Link>
        </div>
      </div>

      <div>
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-sage-deep)]">
              Capsule 01
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
              Winter Sanctuary & Warm Textiles
            </h2>
          </div>
          <p className="max-w-md text-xs text-[var(--color-muted-text)]">
            Double-faced virgin merino, herringbone Belgian flax, and high-fired stoneware.
          </p>
        </div>
        <ProductGrid products={winterEdit} isLoading={isLoading} skeletonCount={4} columns={4} />
      </div>

      <div className="border-t border-[var(--color-border)] pt-12">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-terracotta-text)]">
              Capsule 02
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
              Architectural Desk & Sound
            </h2>
          </div>
          <p className="max-w-md text-xs text-[var(--color-muted-text)]">
            Bead-blasted aluminum acoustics, mechanical field watchmaking, and solid brass tools.
          </p>
        </div>
        <ProductGrid products={studioDeskEdit} isLoading={isLoading} skeletonCount={4} columns={4} />
      </div>
    </section>
  );
}
