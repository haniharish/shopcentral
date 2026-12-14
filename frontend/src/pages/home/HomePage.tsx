import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APP_CONFIG, ROUTES, buildCategoryPath } from '@/constants';
import { useCategoriesQuery, useProductsQuery } from '@/hooks';
import { Button, EmptyState, Skeleton } from '@/components/ui';
import { ProductGrid, ProductImage } from '@/components/product';

const BRAND_BENEFITS = [
  {
    icon: Compass,
    title: 'Curated Selection',
    description:
      'Every product is selected across six departments for material honesty and lasting utility.',
  },
  {
    icon: ShieldCheck,
    title: 'Server-Verified Checkout',
    description:
      'Designed for Spring Boot API integration with authoritative pricing and stock checks.',
  },
  {
    icon: PackageCheck,
    title: 'Order Lifecycle Tracking',
    description:
      'Clear status transitions from confirmation to delivery inside your customer account.',
  },
  {
    icon: Sparkles,
    title: 'Complimentary Dispatch $120+',
    description:
      'Demo shipping threshold automatically applied in your bag and checkout summary.',
  },
];

const DEMO_TESTIMONIALS = [
  {
    quote:
      'The linen field overshirt and stoneware carafe feel cohesive in both weight and finish—quiet, considered pieces without visual noise.',
    author: 'Elena R.',
    context: 'Sample Customer Review · Demo Mode',
  },
  {
    quote:
      'Filtering by department and comparing specifications in Quick View made narrowing down a gift effortless.',
    author: 'Marcus T.',
    context: 'Sample Customer Review · Demo Mode',
  },
  {
    quote:
      'Clear stock indicators and straightforward checkout steps give the storefront a calm, dependable rhythm.',
    author: 'Nadia K.',
    context: 'Sample Customer Review · Demo Mode',
  },
];

export function HomePage() {
  const { data: categories = [], isLoading: categoriesLoading } = useCategoriesQuery();
  const {
    data: catalogData,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useProductsQuery({ pageSize: 24 });

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const allProducts = catalogData?.items ?? [];
  const featuredFlagged = allProducts.filter((p) => p.featured);
  const featuredProducts = (featuredFlagged.length > 0 ? featuredFlagged : allProducts).slice(0, 3);
  const trendingFlagged = allProducts.filter((p) => p.trending);
  const trendingProducts = (trendingFlagged.length > 0 ? trendingFlagged : allProducts).slice(0, 4);
  const newArrivalFlagged = allProducts.filter((p) => p.newArrival);
  const newArrivals = (
    newArrivalFlagged.length > 0 ? newArrivalFlagged : allProducts.slice(4)
  ).slice(0, 4);
  const bestSellerFlagged = allProducts.filter((p) => p.bestSeller);
  const bestSellers = (
    bestSellerFlagged.length > 0 ? bestSellerFlagged : allProducts.slice(8)
  ).slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMessage('Please enter a valid email address.');
      return;
    }
    setNewsletterStatus('success');
    setNewsletterMessage(
      'Thank you for subscribing. Newsletter delivery runs in demo preview mode.',
    );
    setNewsletterEmail('');
  };

  return (
    <div className="bg-[var(--color-warm-ivory)]">
      {/* SECTION A: EDITORIAL HERO */}
      <section className="border-b border-[var(--color-border)]">
        <div className="container-editorial py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 border border-[var(--color-border-strong)] bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-charcoal)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-terracotta)]" />
                <span>Seasonal Edit · Curated Essentials</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-medium leading-[1.08] text-[var(--color-charcoal)]">
                Thoughtful objects for wardrobe, space, and ritual.
              </h1>

              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[var(--color-muted-text)]">
                ShopCentral brings together Italian merino tailoring, tactile reference audio,
                Japanese stoneware, and cold-pressed botanicals in one measured retail house.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to={ROUTES.SHOP}>
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Shop the Catalog
                  </Button>
                </Link>
                <Link to={ROUTES.COLLECTIONS}>
                  <Button variant="outline" size="lg">
                    Explore Collections
                  </Button>
                </Link>
              </div>

              <dl className="grid grid-cols-3 gap-4 border-t border-[var(--color-border)] pt-6 max-w-lg">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted-text)]">
                    Departments
                  </dt>
                  <dd className="mt-1 font-editorial text-xl font-medium text-[var(--color-charcoal)] tabular-nums">
                    6 Curated
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted-text)]">
                    Free Shipping
                  </dt>
                  <dd className="mt-1 font-editorial text-xl font-medium text-[var(--color-charcoal)] tabular-nums">
                    $120+ Orders
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted-text)]">
                    Materials
                  </dt>
                  <dd className="mt-1 font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                    Natural First
                  </dd>
                </div>
              </dl>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-2.5 shadow-[var(--shadow-md)]">
                <ProductImage
                  src="/images/hero-editorial.jpg"
                  alt="ShopCentral curated interior with stoneware, tailored wool coat, and audio hardware"
                  aspectClassName="aspect-[4/3] sm:aspect-[5/4]"
                  priority
                />
                <div className="mt-2.5 flex items-center justify-between px-1.5 py-1 text-xs text-[var(--color-muted-text)]">
                  <span>Winter Sanctuary Series — Studio Composition</span>
                  <Link
                    to={ROUTES.SHOP}
                    className="font-semibold text-[var(--color-terracotta-text)] hover:underline"
                  >
                    {allProducts.length > 0 ? `Browse ${allProducts.length} Pieces →` : 'Browse Catalog →'}
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION B: CATEGORY DISCOVERY */}
      <section className="container-editorial py-16 lg:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
              Departments
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-medium text-[var(--color-charcoal)]">
              Shop by Category
            </h2>
          </div>
          <Link
            to={ROUTES.CATEGORIES}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)] transition-colors"
          >
            <span>View all departments</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6">
          {categoriesLoading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="aspect-[3/4] w-full" />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={buildCategoryPath(cat.slug)}
                  className="group flex flex-col overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white transition-shadow hover:shadow-[var(--shadow-sm)]"
                >
                  <ProductImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    aspectClassName="aspect-[4/5]"
                  />
                  <div className="p-3.5">
                    <h3 className="font-editorial text-base font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-terracotta-text)] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[var(--color-muted-text)] tabular-nums">
                      {cat.productCount} {cat.productCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* SECTION C: FEATURED COLLECTION (Asymmetric Layout) */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-soft-neutral)]/55 py-16 lg:py-20">
        <div className="container-editorial">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-sage-deep)]">
                Featured Capsule
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-tight text-[var(--color-charcoal)]">
                The Quiet Craft Edit
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-muted-text)]">
                An editorial cross-section of our signature pieces: double-faced virgin merino,
                anodized acoustic hardware, and yarn-dyed European flax selected for tonal harmony.
              </p>
              <Link to={ROUTES.COLLECTIONS} className="inline-block">
                <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Explore Collection
                </Button>
              </Link>
            </div>

            <div className="lg:col-span-8">
              <ProductGrid
                products={featuredProducts}
                isLoading={productsLoading}
                skeletonCount={3}
                columns={3}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D: TRENDING PRODUCTS */}
      <section className="container-editorial py-16 lg:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
              In Demand
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-medium text-[var(--color-charcoal)]">
              Trending Now
            </h2>
          </div>
          <Link
            to={ROUTES.SHOP}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]"
          >
            <span>Browse all products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          {productsError && !productsLoading ? (
            <EmptyState
              title="Unable to load live catalog"
              description="The backend catalog could not be reached right now. Verify the API server is running and try again."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    void refetchProducts();
                  }}
                >
                  Retry
                </Button>
              }
            />
          ) : (
            <ProductGrid
              products={trendingProducts}
              isLoading={productsLoading}
              skeletonCount={4}
              columns={4}
            />
          )}
        </div>
      </section>

      {/* SECTION G: PROMOTIONAL CAMPAIGN BANNER */}
      <section className="container-editorial py-4">
        <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6 lg:p-14">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-gold)]">
                Limited Seasonal Dispatch
              </span>
              <h2 className="mt-3 font-editorial text-3xl sm:text-4xl font-medium leading-tight">
                Warm tones, enduring materials, and complimentary delivery over $120.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--color-warm-ivory)]/80">
                Pair objects across Home & Living, Electronics, and Wardrobe—built to age gracefully
                rather than follow seasonal turnover.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={ROUTES.SHOP}>
                  <Button variant="accent" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Shop New Season
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative min-h-[260px] lg:col-span-6">
              <img
                src="/images/campaign-banner.jpg"
                alt="Curated arrangement of terracotta linen, desk lamp, botanical amber bottle, and leather folio"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: NEW ARRIVALS */}
      <section className="container-editorial py-16 lg:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-sage-deep)]">
              Just Landed
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-medium text-[var(--color-charcoal)]">
              New Arrivals
            </h2>
          </div>
          <Link
            to={`${ROUTES.SHOP}?sort=newest`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]"
          >
            <span>See newest first</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          <ProductGrid
            products={newArrivals}
            isLoading={productsLoading}
            skeletonCount={4}
            columns={4}
          />
        </div>
      </section>

      {/* SECTION F: BEST SELLERS */}
      <section className="border-t border-[var(--color-border)] bg-white/60 py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted-text)]">
                Most Returned To
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-medium text-[var(--color-charcoal)]">
                Best Sellers
              </h2>
            </div>
            <span className="text-xs text-[var(--color-muted-text)]">
              {APP_CONFIG.useMockApi ? 'Demo catalog selection' : 'Current catalog selection'}
            </span>
          </div>

          <div className="mt-8">
            <ProductGrid
              products={bestSellers}
              isLoading={productsLoading}
              skeletonCount={4}
              columns={4}
            />
          </div>
        </div>
      </section>

      {/* SECTION H: BRAND BENEFITS */}
      <section className="border-t border-[var(--color-border)] py-16">
        <div className="container-editorial">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-warm-ivory)] text-[var(--color-charcoal)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-text)]">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION I: TESTIMONIALS (Sample Demo Mode Only) */}
      {APP_CONFIG.useMockApi && (
        <section className="border-t border-[var(--color-border)] bg-[var(--color-soft-neutral)]/50 py-16">
          <div className="container-editorial">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
                  Sample Customer Impressions
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
                  Notes from the Archive
                </h2>
              </div>
              <span className="text-xs font-medium text-[var(--color-muted-text)]">
                Illustrative demo testimonials
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {DEMO_TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.author}
                  className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6"
                >
                  <p className="font-editorial text-lg leading-relaxed text-[var(--color-charcoal)]">
                    “{item.quote}”
                  </p>
                  <footer className="mt-5 border-t border-[var(--color-border)] pt-3 text-xs">
                    <p className="font-semibold text-[var(--color-charcoal)]">{item.author}</p>
                    <p className="text-[var(--color-muted-text)]">{item.context}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION J: NEWSLETTER */}
      <section className="border-t border-[var(--color-border)] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="mx-auto max-w-2xl rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-8 sm:p-12 text-center shadow-[var(--shadow-xs)]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-terracotta-text)]">
              Editorial Dispatches
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
              Receive seasonal releases
            </h2>
            <p className="mt-2.5 text-sm text-[var(--color-muted-text)]">
              Occasional notes on new studio arrivals and archival restocks. Demo subscription
              adapter active.
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
                }}
                placeholder="Enter your email address"
                aria-label="Newsletter email address"
                className="h-11 flex-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)]/40 px-4 text-sm text-[var(--color-dark-text)] placeholder:text-[var(--color-subtle-text)] focus:border-[var(--color-charcoal)] focus:bg-white focus:outline-none"
              />
              <Button type="submit" variant="primary" size="md">
                Subscribe
              </Button>
            </form>

            {newsletterStatus === 'error' && (
              <p role="alert" className="mt-3 text-xs font-medium text-[var(--color-danger)]">
                {newsletterMessage}
              </p>
            )}
            {newsletterStatus === 'success' && (
              <p
                role="status"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-success)]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{newsletterMessage}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
