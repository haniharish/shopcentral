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

      <div className="mt-6 border-b border-[#1B0E0D] pb-8 max-w-3xl">
        <p className="font-tech text-[10px] font-bold text-[#C72A09]">
          DEPARTMENTS // SEASON 04
        </p>
        <h1 className="mt-2 font-editorial text-5xl sm:text-7xl font-bold uppercase text-[#1B0E0D]">
          CATEGORIES
        </h1>
        <p className="mt-3 text-base text-[#594D4A]">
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
                className="group flex flex-col border border-[#D9D9D9] bg-[#E3E2DE] transition-colors duration-300 hover:border-[#C72A09]"
              >
                <ProductImage
                  src={cat.imageUrl}
                  alt={cat.name}
                  aspectClassName="aspect-[4/3]"
                  editorial
                />
                <div className="flex flex-1 flex-col justify-between border-t border-[#D9D9D9] bg-white p-6 group-hover:border-[#C72A09]">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="font-editorial text-2xl font-bold uppercase text-[#1B0E0D] group-hover:text-[#C72A09] transition-colors">
                        {cat.name}
                      </h2>
                      <span className="font-tech text-[10px] font-bold text-[#594D4A] tabular-nums">
                        {cat.productCount} {cat.productCount === 1 ? 'PIECE' : 'PIECES'}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#594D4A]">
                      {cat.description}
                    </p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 font-tech text-[11px] font-bold text-[#1B0E0D] group-hover:text-[#C72A09]">
                    <span>EXPLORE {cat.name}</span>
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
