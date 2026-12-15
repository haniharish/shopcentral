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
import { formatCurrency } from '@/utils';
import { Button, EmptyState, Skeleton } from '@/components/ui';
import { ProductCard, ProductGrid, ProductImage } from '@/components/product';

const MANIFESTO_COPY = {
  lead: 'WE BELIEVE SHOPPING SHOULD BE',
  highlightOne: 'MORE THAN A TRANSACTION.',
  middle: 'IT SHOULD BE AN',
  highlightTwo: 'EXPRESSION OF IDENTITY, STYLE, AND INDIVIDUALITY.',
};

const BRAND_BENEFITS = [
  {
    code: '01',
    icon: Compass,
    title: 'Curated Selection',
    description:
      'Every product is selected across six departments for material honesty and lasting utility.',
  },
  {
    code: '02',
    icon: ShieldCheck,
    title: 'Server-Verified Checkout',
    description:
      'Spring Boot REST API integration enforcing authoritative pricing and stock checks.',
  },
  {
    code: '03',
    icon: PackageCheck,
    title: `Complimentary Dispatch ${formatCurrency(APP_CONFIG.freeShippingThreshold)}+`,
    description:
      'Orders meeting the storefront threshold qualify automatically for standard delivery.',
  },
  {
    code: '04',
    icon: Sparkles,
    title: 'Enduring Composition',
    description:
      'Small-batch apparel, anodized audio hardware, and raw stoneware engineered to age with use.',
  },
];

const DEMO_TESTIMONIALS = [
  {
    quote:
      'The linen weave and weight feel considered from day one—nothing about the packaging or fit felt mass-produced.',
    author: 'Elena M.',
    context: 'Sample Customer Review · Demo Mode',
  },
  {
    quote:
      'Clear stock indicators and streamlined checkout made ordering effortless across desktop and mobile.',
    author: 'Marcus T.',
    context: 'Sample Customer Review · Demo Mode',
  },
  {
    quote:
      'The acoustic speaker blends cleanly into a quiet desk setup without glossy branding or distractions.',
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
  const featuredProducts = (featuredFlagged.length > 0 ? featuredFlagged : allProducts).slice(0, 4);
  const trendingFlagged = allProducts.filter((p) => p.trending);
  const trendingProducts = (trendingFlagged.length > 0 ? trendingFlagged : allProducts).slice(0, 4);
  const newArrivalFlagged = allProducts.filter((p) => p.newArrival);
  const newArrivals = (
    newArrivalFlagged.length > 0 ? newArrivalFlagged : allProducts.slice(4)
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

  const primaryFeature = featuredProducts[0];
  const secondaryFeature = featuredProducts[1];
  const trailingFeatured = featuredProducts.slice(2, 4);

  return (
    <div className="bg-[#E3E2DE] text-[#1B0E0D]">
      {/* SECTION A: FULL-SCREEN BRUTALIST HERO */}
      <section className="relative min-h-[100vh] w-full overflow-hidden bg-[#1B0E0D] text-[#E3E2DE] flex flex-col justify-between border-b border-[#E3E2DE]/20">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/prod-merino-coat.jpg"
            alt="ShopCentral Season 04 Editorial Silhouette"
            className="h-full w-full object-cover object-center opacity-60 grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B0E0D] via-[#1B0E0D]/45 to-[#1B0E0D]/60" />
        </div>

        {/* Top Technical Meta Strip */}
        <div className="relative z-10 container-editorial pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E2DE]/25 pb-4 font-tech text-[10px] sm:text-xs text-[#E3E2DE]/80">
            <span>ARCHIVE // SEASON 04</span>
            <span>BRUTALIST CONTEMPORARY HOUSE</span>
            <span className="text-[#31EF07]">PORT: 5181 // LIVE INVENTORY</span>
          </div>
        </div>

        {/* Bottom-Aligned Massive Display Headline + CTA */}
        <div className="relative z-10 container-editorial pb-10 sm:pb-14 pt-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.165, 0.84, 0.44, 1] }}
            className="space-y-8"
          >
            <h1 className="font-editorial text-[16vw] sm:text-[13.5vw] font-bold uppercase tracking-[-0.04em] leading-[0.80] select-none">
              <span className="block text-[#E3E2DE]">SHOP</span>
              <span className="block pl-[10vw] sm:pl-[20vw] text-[#C72A09]">BEYOND</span>
              <span className="block text-[#E3E2DE]">ORDINARY.</span>
            </h1>

            <div className="grid grid-cols-1 gap-6 border-t border-[#E3E2DE]/25 pt-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#E3E2DE]/85">
                  Season 04 unites double-faced Italian merino tailoring, CNC aluminum audio
                  instruments, Japanese mineral stoneware, and cold-pressed botanicals under sharp
                  architectural restraint.
                </p>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <dl className="flex items-center gap-6 font-tech text-[10px] text-[#E3E2DE]/80">
                  <div>
                    <dt className="text-[#E3E2DE]/50">DEPARTMENTS</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#E3E2DE] tabular-nums">
                      0{categories.length || 6}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#E3E2DE]/50">ACTIVE PIECES</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#31EF07] tabular-nums">
                      {allProducts.length || 12}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#E3E2DE]/50">SHIPPING</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#E3E2DE] tabular-nums">
                      {formatCurrency(APP_CONFIG.freeShippingThreshold)}+ FREE
                    </dd>
                  </div>
                </dl>

                <Link
                  to={ROUTES.SHOP}
                  className="inline-flex h-12 items-center justify-center gap-3 border border-[#C72A09] bg-[#C72A09] px-8 font-tech text-xs font-bold text-[#E3E2DE] transition-colors duration-300 ease-[var(--ease-editorial)] hover:border-[#31EF07] hover:bg-[#31EF07] hover:text-[#1B0E0D]"
                >
                  <span>SHOP NOW</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION B: MANIFESTO SECTION */}
      <section className="border-b border-[#1B0E0D] bg-[#E3E2DE] py-16 sm:py-24">
        <div className="container-editorial">
          <div className="grid grid-cols-1 gap-8 border-t border-[#1B0E0D] pt-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="font-tech text-xs font-bold text-[#C72A09]">
                MANIFESTO // 01
              </p>
              <p className="mt-2 font-tech text-[10px] text-[#594D4A]">
                MATERIAL HONESTY · SHARP FORM
              </p>
            </div>

            <div className="lg:col-span-9">
              <p className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[-0.03em] leading-[0.95] text-[#1B0E0D]">
                &ldquo;{MANIFESTO_COPY.lead}{' '}
                <span className="text-[#61220F]">{MANIFESTO_COPY.highlightOne}</span>{' '}
                {MANIFESTO_COPY.middle}{' '}
                <span className="text-[#61220F]">{MANIFESTO_COPY.highlightTwo}</span>&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C: CATEGORY DIVIDER RIBBON + DEPARTMENT STRIP */}
      <section className="border-b border-[#1B0E0D] bg-[#E3E2DE]">
        <div className="overflow-hidden border-b border-[#1B0E0D] py-3 sm:py-4">
          <p className="whitespace-nowrap font-editorial text-[12vw] font-bold uppercase tracking-[-0.04em] leading-[0.86] text-[#61220F] select-none px-4">
            NEW SEASON / NEW PERSPECTIVE
          </p>
        </div>

        <div className="container-editorial py-12 lg:py-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
            <div>
              <p className="font-tech text-[10px] font-bold text-[#C72A09]">
                TAXONOMY // INDEX
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-5xl font-bold uppercase text-[#1B0E0D]">
                DEPARTMENTS
              </h2>
            </div>
            <Link
              to={ROUTES.CATEGORIES}
              className="brutal-link inline-flex items-center gap-1.5 font-tech text-[11px] font-bold text-[#1B0E0D]"
            >
              <span>ALL DEPARTMENTS</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categoriesLoading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} className="aspect-[3/4] w-full" />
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
                      aspectClassName="aspect-[4/5]"
                      editorial
                    />
                    <div className="border-t border-[#D9D9D9] p-3 group-hover:border-[#C72A09]">
                      <h3 className="font-editorial text-base font-bold uppercase text-[#1B0E0D] group-hover:text-[#C72A09] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1 font-tech text-[10px] text-[#594D4A] tabular-nums">
                        {cat.productCount} {cat.productCount === 1 ? 'ITEM' : 'ITEMS'}
                      </p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* SECTION D: FEATURED PRODUCTS (Asymmetric 12-column Brutalist Showcase) */}
      <section className="border-b border-[#1B0E0D] bg-[#E3E2DE] py-16 lg:py-24">
        <div className="container-editorial">
          <div className="flex flex-col gap-3 border-b border-[#1B0E0D] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-tech text-[10px] font-bold text-[#C72A09]">
                ARCHIVE EDIT // FEATURED
              </p>
              <h2 className="mt-1.5 font-editorial text-4xl sm:text-6xl font-bold uppercase text-[#1B0E0D]">
                FEATURED CAPSULE
              </h2>
            </div>
            <Link
              to={ROUTES.COLLECTIONS}
              className="brutal-link inline-flex items-center gap-2 font-tech text-[11px] font-bold text-[#1B0E0D]"
            >
              <span>VIEW COLLECTIONS</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {productsError && !productsLoading ? (
            <div className="mt-10">
              <EmptyState
                title="Unable to load live catalog"
                description="The backend catalog could not be reached right now. Verify the API server is running and try again."
                action={
                  <Button
                    variant="accent"
                    onClick={() => {
                      void refetchProducts();
                    }}
                  >
                    Retry
                  </Button>
                }
              />
            </div>
          ) : productsLoading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Skeleton className="lg:col-span-7 aspect-[4/5]" />
              <Skeleton className="lg:col-span-5 lg:mt-32 aspect-[4/5]" />
            </div>
          ) : (
            <div className="mt-10 space-y-10">
              {(primaryFeature || secondaryFeature) && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                  {primaryFeature && (
                    <div className="lg:col-span-7">
                      <ProductCard product={primaryFeature} />
                    </div>
                  )}
                  {secondaryFeature && (
                    <div className="lg:col-span-5 lg:mt-32">
                      <ProductCard product={secondaryFeature} />
                    </div>
                  )}
                </div>
              )}

              {trailingFeatured.length > 0 && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12 lg:items-start">
                  {trailingFeatured[0] && (
                    <div className="md:col-span-5">
                      <ProductCard product={trailingFeatured[0]} />
                    </div>
                  )}
                  {trailingFeatured[1] && (
                    <div className="md:col-span-7 lg:mt-16">
                      <ProductCard product={trailingFeatured[1]} />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION E: TRENDING NOW */}
      <section className="border-b border-[#1B0E0D] bg-[#E3E2DE] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-tech text-[10px] font-bold text-[#61220F]">
                IN DEMAND // ROTATION
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-5xl font-bold uppercase text-[#1B0E0D]">
                TRENDING NOW
              </h2>
            </div>
            <Link
              to={ROUTES.SHOP}
              className="brutal-link inline-flex items-center gap-1.5 font-tech text-[11px] font-bold text-[#1B0E0D]"
            >
              <span>BROWSE ALL PIECES</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            <ProductGrid
              products={trendingProducts}
              isLoading={productsLoading}
              skeletonCount={4}
              columns={4}
            />
          </div>
        </div>
      </section>

      {/* SECTION F: CAMPAIGN BANNER */}
      <section className="bg-[#1B0E0D] text-[#E3E2DE] border-b border-[#1B0E0D]">
        <div className="container-editorial py-14 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="font-tech text-[10px] font-bold text-[#31EF07]">
                CAMPAIGN // AUTUMN DISPATCH
              </p>
              <h2 className="font-editorial text-4xl sm:text-6xl font-bold uppercase leading-[0.9] text-[#E3E2DE]">
                ENDURING MATERIALS. ZERO ORNAMENTATION.
              </h2>
              <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#E3E2DE]/75">
                Every addition to the ShopCentral archive balances permanence with sharp utility.
                Orders over {formatCurrency(APP_CONFIG.freeShippingThreshold)} qualify automatically for complimentary dispatch.
              </p>
              <div className="pt-2">
                <Link to={ROUTES.SHOP}>
                  <Button variant="accent" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    EXPLORE SHOP
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-[#E3E2DE]/25 bg-[#1B0E0D] p-2">
                <ProductImage
                  src="/images/prod-desk-speaker.jpg"
                  alt="Monolith Acoustic Speaker Study"
                  aspectClassName="aspect-[4/3]"
                  editorial
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION G: NEW ARRIVALS */}
      <section className="border-b border-[#1B0E0D] bg-[#E3E2DE] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-tech text-[10px] font-bold text-[#C72A09]">
                LATEST RELEASES // S04
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-5xl font-bold uppercase text-[#1B0E0D]">
                NEW ARRIVALS
              </h2>
            </div>
            <span className="font-tech text-[10px] text-[#594D4A]">
              {APP_CONFIG.useMockApi ? 'DEMO CATALOG SELECTION' : 'CURRENT CATALOG SELECTION'}
            </span>
          </div>

          <div className="mt-8">
            <ProductGrid
              products={newArrivals}
              isLoading={productsLoading}
              skeletonCount={4}
              columns={4}
            />
          </div>
        </div>
      </section>

      {/* SECTION H: BRAND PILLARS */}
      <section className="border-b border-[#1B0E0D] bg-[#E3E2DE] py-16">
        <div className="container-editorial">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="border border-[#D9D9D9] bg-white p-6 transition-colors duration-300 hover:border-[#C72A09]"
                >
                  <div className="flex items-center justify-between border-b border-[#D9D9D9] pb-3">
                    <span className="font-tech text-xs font-bold text-[#C72A09]">
                      [{benefit.code}]
                    </span>
                    <Icon className="h-4 w-4 text-[#1B0E0D]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-editorial text-xl font-bold uppercase text-[#1B0E0D]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#594D4A]">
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
        <section className="border-b border-[#1B0E0D] bg-[#DCDAD4] py-16">
          <div className="container-editorial">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-tech text-[10px] font-bold text-[#C72A09]">
                  ARCHIVE NOTES // SAMPLE
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-bold uppercase text-[#1B0E0D]">
                  CUSTOMER IMPRESSIONS
                </h2>
              </div>
              <span className="font-tech text-[10px] text-[#594D4A]">
                ILLUSTRATIVE DEMO TESTIMONIALS
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {DEMO_TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.author}
                  className="flex flex-col justify-between border border-[#1B0E0D] bg-[#E3E2DE] p-6"
                >
                  <p className="font-editorial text-lg font-medium leading-snug text-[#1B0E0D]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <footer className="mt-5 border-t border-[#D9D9D9] pt-3 text-xs">
                    <p className="font-tech font-bold text-[#1B0E0D]">{item.author}</p>
                    <p className="text-[#594D4A]">{item.context}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION J: EDITORIAL DISPATCH FORM */}
      <section className="bg-[#E3E2DE] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="mx-auto max-w-2xl border border-[#1B0E0D] bg-[#1B0E0D] p-8 sm:p-12 text-center text-[#E3E2DE]">
            <p className="font-tech text-[10px] font-bold text-[#31EF07]">
              EDITORIAL DISPATCHES // SEASON 04
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-bold uppercase text-[#E3E2DE]">
              RECEIVE SEASONAL RELEASES
            </h2>
            <p className="mt-2.5 text-sm text-[#E3E2DE]/75">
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
                placeholder="YOUR@EMAIL.COM"
                aria-label="Newsletter email address"
                className="h-12 flex-1 border-b border-[#E3E2DE]/40 bg-transparent px-2 font-tech text-xs text-[#E3E2DE] placeholder:text-[#E3E2DE]/45 focus:border-[#31EF07] focus:outline-none"
              />
              <Button
                type="submit"
                size="lg"
                className="border-[#31EF07] bg-[#31EF07] text-[#1B0E0D] hover:bg-[#E3E2DE] hover:border-[#E3E2DE]"
              >
                Subscribe
              </Button>
            </form>

            {newsletterStatus === 'error' && (
              <p role="alert" className="mt-3 text-xs font-medium text-[#ff8b73]">
                {newsletterMessage}
              </p>
            )}
            {newsletterStatus === 'success' && (
              <p
                role="status"
                className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-[#31EF07]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{newsletterMessage}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
