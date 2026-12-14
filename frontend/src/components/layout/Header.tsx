import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ShieldCheck,
} from 'lucide-react';
import { ROUTES } from '@/constants';
import {
  useAuthStore,
  useCartStore,
  useUIStore,
  useWishlistStore,
} from '@/store';
import { Logo } from '@/components/common';
import { DesktopNavigation } from '@/components/navigation';

export function Header() {
  const navigate = useNavigate();
  const openMobileMenu = useUIStore((state) => state.openMobileMenu);
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);
  const cartCount = useCartStore((state) => state.getItemCount());
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const { user, isAuthenticated } = useAuthStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    if (trimmed) {
      navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(ROUTES.SEARCH);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-warm-ivory)]/95 backdrop-blur-md">
      <div className="container-editorial flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-charcoal)] hover:bg-[var(--color-soft-neutral)] lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Logo />
        </div>

        <DesktopNavigation />

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? 'Close search bar' : 'Search products'}
            aria-expanded={searchOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-charcoal)] transition-colors hover:bg-[var(--color-soft-neutral)] cursor-pointer"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          {user?.role === 'ADMIN' && (
            <Link
              to={ROUTES.ADMIN}
              aria-label="Admin Console"
              title="Admin Console"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-white px-3 text-xs font-semibold text-[var(--color-charcoal)] transition-colors hover:border-[var(--color-charcoal)]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-terracotta)]" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}

          <Link
            to={isAuthenticated ? ROUTES.ACCOUNT : ROUTES.LOGIN}
            aria-label={isAuthenticated ? 'My Account' : 'Sign In'}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] px-2.5 text-sm font-medium text-[var(--color-charcoal)] transition-colors hover:bg-[var(--color-soft-neutral)]"
          >
            <User className="h-5 w-5" aria-hidden="true" />
            <span className="hidden md:inline text-xs uppercase tracking-[0.08em]">
              {isAuthenticated && user ? user.fullName.split(' ')[0] : 'Account'}
            </span>
          </Link>

          <Link
            to={ROUTES.WISHLIST}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-charcoal)] transition-colors hover:bg-[var(--color-soft-neutral)]"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-sage-deep)] px-1 text-[10px] font-bold text-white tabular-nums">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-charcoal)] bg-[var(--color-charcoal)] px-3 text-[var(--color-warm-ivory)] transition-colors hover:bg-[#38342f] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[var(--color-border)] bg-white py-3.5">
          <div className="container-editorial">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Sitewide product search"
              className="mx-auto flex max-w-2xl items-center gap-2"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-text)]"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search apparel, audio hardware, ceramics, skincare..."
                  aria-label="Search catalog"
                  className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)]/40 pl-10 pr-4 text-sm text-[var(--color-dark-text)] placeholder:text-[var(--color-subtle-text)] focus:border-[var(--color-charcoal)] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 rounded-[var(--radius-sm)] bg-[var(--color-charcoal)] px-5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-warm-ivory)] transition-colors hover:bg-[#38342f] cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
