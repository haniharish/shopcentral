import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Search,
  ShoppingBag,
  User,
  ShieldCheck,
} from 'lucide-react';
import {
  CATEGORY_MENU_ITEMS,
  MAIN_NAV_ITEMS,
  ROUTES,
  buildCategoryPath,
} from '@/constants';
import {
  useAuthStore,
  useCartStore,
  useUIStore,
  useWishlistStore,
} from '@/store';
import { Drawer } from '@/components/ui';
import { cn } from '@/utils';

export function MobileNavigation() {
  const isOpen = useUIStore((state) => state.isMobileMenuOpen);
  const closeMenu = useUIStore((state) => state.closeMobileMenu);
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);
  const cartCount = useCartStore((state) => state.getItemCount());
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const { user, isAuthenticated } = useAuthStore();

  const [categoriesExpanded, setCategoriesExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    closeMenu();
    if (trimmed) {
      navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}`);
      setSearchQuery('');
    } else {
      navigate(ROUTES.SEARCH);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeMenu}
      title="Menu"
      subtitle="Explore ShopCentral"
      side="left"
      size="sm"
    >
      <div className="flex flex-col gap-6">
        <form onSubmit={handleSearchSubmit} role="search" aria-label="Mobile product search">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-text)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search curated goods..."
              aria-label="Search products"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white pl-9 pr-3 text-sm text-[var(--color-dark-text)] placeholder:text-[var(--color-subtle-text)] focus:border-[var(--color-charcoal)] focus:outline-none"
            />
          </div>
        </form>

        <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-[var(--color-border)]">
          {MAIN_NAV_ITEMS.map((item) => {
            if (item.hasDropdown) {
              return (
                <div key={item.label} className="py-2">
                  <button
                    type="button"
                    aria-expanded={categoriesExpanded}
                    onClick={() => setCategoriesExpanded((prev) => !prev)}
                    className="flex w-full items-center justify-between py-2 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-charcoal)] cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 transition-transform',
                        categoriesExpanded && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {categoriesExpanded && (
                    <div className="mt-1 flex flex-col gap-1 pl-3 pb-2">
                      <Link
                        to={ROUTES.CATEGORIES}
                        className="py-1.5 text-sm font-medium text-[var(--color-terracotta-text)]"
                      >
                        All Categories
                      </Link>
                      {CATEGORY_MENU_ITEMS.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={buildCategoryPath(cat.slug)}
                          className="py-1.5 text-sm text-[var(--color-muted-text)] hover:text-[var(--color-charcoal)]"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === ROUTES.HOME}
                className={({ isActive }) =>
                  cn(
                    'py-3.5 text-sm font-semibold uppercase tracking-[0.08em] transition-colors',
                    isActive ? 'text-[var(--color-terracotta-text)]' : 'text-[var(--color-charcoal)]',
                  )
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-5">
          <Link
            to={isAuthenticated ? ROUTES.ACCOUNT : ROUTES.LOGIN}
            className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)]"
          >
            <span className="flex items-center gap-2.5">
              <User className="h-4 w-4" aria-hidden="true" />
              {isAuthenticated && user ? user.fullName : 'Sign In / Register'}
            </span>
          </Link>

          <Link
            to={ROUTES.WISHLIST}
            className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)]"
          >
            <span className="flex items-center gap-2.5">
              <Heart className="h-4 w-4" aria-hidden="true" />
              Wishlist
            </span>
            <span className="tabular-nums text-xs font-semibold text-[var(--color-muted-text)]">
              {wishlistCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => {
              closeMenu();
              openCartDrawer();
            }}
            className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-charcoal)] bg-[var(--color-charcoal)] px-4 py-3 text-sm font-medium text-[var(--color-warm-ivory)] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Shopping Bag
            </span>
            <span className="tabular-nums text-xs font-semibold">{cartCount}</span>
          </button>

          {user?.role === 'ADMIN' && (
            <Link
              to={ROUTES.ADMIN}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--color-terracotta)]/40 bg-[var(--color-terracotta)]/10 px-4 py-3 text-sm font-semibold text-[var(--color-terracotta-text)]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin Console
            </Link>
          )}
        </div>
      </div>
    </Drawer>
  );
}
