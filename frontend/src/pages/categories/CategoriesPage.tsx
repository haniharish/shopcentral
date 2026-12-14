import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buildCategoryPath } from '@/constants';
import { useCategoriesQuery } from '@/hooks';
import { Breadcrumbs } from '@/components/navigation';
import { Skeleton } from '@/components/ui';
import { ProductImage } from '@/components/product';

export function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategoriesQuery();

  return (
    <section className="container-editorial py-10 lg:py-16">
      <Breadcrumbs items={[{ label: 'Categories' }]} />

      <div className="mt-6 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
          Curated Departments
        </p>
        <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium text-[var(--color-charcoal)]">
          Browse by Category
        </h1>
        <p className="mt-3 text-base text-[var(--color-muted-text)]">
          Each department represents a focused discipline—from natural-fiber tailoring to tactile
          tabletop acoustics and apothecary skincare.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="aspect-[4/3] w-full" />
            ))
          : categories.map((cat) => (
              <Link
                key={cat.id}
                to={buildCategoryPath(cat.slug)}
                className="group flex flex-col overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white transition-shadow hover:shadow-[var(--shadow-md)]"
              >
                <ProductImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  aspectClassName="aspect-[4/3]"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-terracotta-text)] transition-colors">
                        {cat.name}
                      </h2>
                      <span className="text-xs font-medium text-[var(--color-muted-text)] tabular-nums">
                        {cat.productCount} {cat.productCount === 1 ? 'piece' : 'pieces'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-text)]">
                      {cat.description}
                    </p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-charcoal)] group-hover:text-[var(--color-terracotta-text)]">
                    <span>Explore {cat.name}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            ))}
      </div>
    </section>
  );
}
