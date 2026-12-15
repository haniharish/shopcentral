import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { ROUTES, buildProductPath } from '@/constants';
import { useDebounce, useProductsQuery } from '@/hooks';
import { Breadcrumbs } from '@/components/navigation';
import { Button, EmptyState } from '@/components/ui';
import { ProductGrid } from '@/components/product';
import { formatCurrency } from '@/utils';

const SUGGESTED_TERMS = ['Wool', 'Headphones', 'Stoneware', 'Linen', 'Serum', 'Watch'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 250);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed }, { replace: true });
    } else if (searchParams.has('q')) {
      setSearchParams({}, { replace: true });
    }
  }, [debouncedQuery, setSearchParams, searchParams]);

  const { data, isLoading, isFetching } = useProductsQuery({
    search: debouncedQuery.trim() || undefined,
    pageSize: 24,
  });

  const results = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <section className="container-editorial py-10 lg:py-16">
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <div className="mt-6 max-w-3xl">
        <p className="font-tech text-[10px] font-bold text-[#C72A09]">
          CATALOG SEARCH // S.04
        </p>
        <h1 className="mt-2 font-editorial text-5xl sm:text-6xl font-bold uppercase text-[#1B0E0D]">
          FIND OBJECTS
        </h1>

        <div className="relative mt-6">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#594D4A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, material, SKU, or department..."
            aria-label="Search products"
            autoFocus
            className="h-13 w-full border border-[#1B0E0D] bg-white pl-12 pr-11 font-tech text-xs text-[#1B0E0D] placeholder:text-[#6E625F] focus:border-[#C72A09] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#594D4A] hover:text-[#C72A09] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Quick suggestions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-tech text-[10px] text-[#594D4A]">SUGGESTED:</span>
          {SUGGESTED_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="border border-[#1B0E0D] bg-white px-3 py-1 font-tech text-[10px] font-bold text-[#1B0E0D] transition-colors duration-300 hover:border-[#C72A09] hover:bg-[#1B0E0D] hover:text-[#31EF07] cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Live instant match list when typing */}
        {query.trim().length >= 2 && results.length > 0 && (
          <div
            aria-label="Search suggestions"
            className="mt-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white divide-y divide-[var(--color-border)]"
          >
            {results.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to={buildProductPath(item.slug)}
                className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[var(--color-warm-ivory)]/60"
              >
                <div>
                  <span className="font-medium text-[var(--color-charcoal)]">{item.name}</span>
                  <span className="ml-2 text-xs text-[var(--color-muted-text)]">
                    in {item.categoryName}
                  </span>
                </div>
                <span className="text-xs font-semibold tabular-nums text-[var(--color-charcoal)]">
                  {formatCurrency(item.price)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-10 border-t border-[var(--color-border)] pt-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-[var(--color-muted-text)] tabular-nums">
            {isFetching
              ? 'Searching catalog...'
              : debouncedQuery.trim()
                ? `${total} ${total === 1 ? 'result' : 'results'} for “${debouncedQuery.trim()}”`
                : `Showing all ${total} curated products`}
          </p>
        </div>

        {!isLoading && results.length === 0 ? (
          <EmptyState
            title="No products matched your search"
            description={`We couldn't find anything matching “${debouncedQuery.trim()}”. Try another keyword or browse our full catalog.`}
            action={
              <div className="flex gap-3">
                <Button variant="primary" onClick={() => setQuery('')}>
                  Clear Search
                </Button>
                <Link to={ROUTES.SHOP}>
                  <Button variant="outline">Browse Shop</Button>
                </Link>
              </div>
            }
          />
        ) : (
          <ProductGrid products={results} isLoading={isLoading} skeletonCount={8} columns={4} />
        )}
      </div>
    </section>
  );
}
