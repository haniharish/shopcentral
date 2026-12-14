import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { APP_CONFIG } from '@/constants';
import { useCategoriesQuery, useDebounce, useProductsQuery } from '@/hooks';
import type { ProductSortOption } from '@/types';
import { Breadcrumbs } from '@/components/navigation';
import { Button, Drawer, EmptyState, Pagination } from '@/components/ui';
import {
  ProductFilters,
  ProductGrid,
  ProductSort,
  type ProductFiltersState,
} from '@/components/product';

export function ShopPage() {
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSort = (searchParams.get('sort') as ProductSortOption) || 'featured';
  const initialQuery = searchParams.get('q') || '';
  const initialPage = Number(searchParams.get('page') || '1') || 1;

  const [searchInput, setSearchInput] = useState(initialQuery);
  const debouncedSearch = useDebounce(searchInput, 250);
  const [sort, setSort] = useState<ProductSortOption>(initialSort);
  const [page, setPage] = useState(initialPage);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<ProductFiltersState>({
    category: routeCategory || searchParams.get('category') || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    inStockOnly: searchParams.get('inStock') === 'true',
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: routeCategory || 'all',
    }));
    setPage(1);
  }, [routeCategory]);

  const parsedMin = filters.minPrice !== '' ? Number(filters.minPrice) : undefined;
  const parsedMax = filters.maxPrice !== '' ? Number(filters.maxPrice) : undefined;

  const { data: categories = [] } = useCategoriesQuery();
  const { data, isLoading, isError, refetch } = useProductsQuery({
    search: debouncedSearch || undefined,
    category: filters.category !== 'all' ? filters.category : undefined,
    minPrice: parsedMin,
    maxPrice: parsedMax,
    inStockOnly: filters.inStockOnly || undefined,
    sort,
    page,
    pageSize: APP_CONFIG.defaultPageSize,
  });

  const activeCategory = useMemo(
    () => categories.find((cat) => cat.slug === filters.category),
    [categories, filters.category],
  );

  const handleFiltersChange = (next: ProductFiltersState) => {
    setFilters(next);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters({
      category: routeCategory || 'all',
      minPrice: '',
      maxPrice: '',
      inStockOnly: false,
    });
    setSort('featured');
    setPage(1);
    setSearchParams({});
  };

  const products = data?.items ?? [];
  const totalCount = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <section className="container-editorial py-10 lg:py-14">
      <Breadcrumbs
        items={
          activeCategory
            ? [{ label: 'Shop', to: '/shop' }, { label: activeCategory.name }]
            : [{ label: 'Shop' }]
        }
      />

      <div className="mt-6 flex flex-col gap-4 border-b border-[var(--color-border)] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            {activeCategory ? 'Department' : 'Complete Catalog'}
          </p>
          <h1 className="mt-1.5 font-editorial text-4xl font-medium text-[var(--color-charcoal)]">
            {activeCategory ? activeCategory.name : 'All Curated Goods'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-muted-text)]">
            {activeCategory
              ? activeCategory.description
              : 'Explore wardrobe essentials, acoustic hardware, stoneware, botanicals, and everyday carry objects.'}
          </p>
        </div>

        <div className="text-xs font-medium text-[var(--color-muted-text)] tabular-nums">
          {totalCount} {totalCount === 1 ? 'product' : 'products'} found
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => setMobileFiltersOpen(true)}
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            className="lg:hidden"
          >
            Filters
          </Button>

          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-text)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by product name or SKU..."
              aria-label="Filter products by keyword"
              className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white pl-10 pr-9 text-sm text-[var(--color-dark-text)] placeholder:text-[var(--color-subtle-text)] focus:border-[var(--color-charcoal)] focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear filter search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-muted-text)] hover:text-[var(--color-charcoal)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs uppercase tracking-[0.1em] text-[var(--color-muted-text)]">
            Sort
          </span>
          <ProductSort
            value={sort}
            onChange={(nextSort) => {
              setSort(nextSort);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5">
            <ProductFilters
              categories={categories}
              filters={filters}
              onChange={handleFiltersChange}
              onReset={handleResetFilters}
            />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {isError ? (
            <EmptyState
              title="Unable to load products"
              description="We encountered an error reaching the catalog service."
              action={
                <Button variant="primary" onClick={() => refetch()}>
                  Retry
                </Button>
              }
            />
          ) : !isLoading && products.length === 0 ? (
            <EmptyState
              title="No matching pieces found"
              description="Try widening your price range, clearing search keywords, or switching departments."
              action={
                <Button variant="primary" onClick={handleResetFilters}>
                  Clear All Filters
                </Button>
              }
            />
          ) : (
            <>
              <ProductGrid
                products={products}
                isLoading={isLoading}
                skeletonCount={6}
                columns={3}
              />

              <div className="mt-10">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filters"
        subtitle="Narrow your catalog view"
        side="left"
        size="sm"
      >
        <ProductFilters
          categories={categories}
          filters={filters}
          onChange={handleFiltersChange}
          onReset={() => {
            handleResetFilters();
            setMobileFiltersOpen(false);
          }}
        />
      </Drawer>
    </section>
  );
}
