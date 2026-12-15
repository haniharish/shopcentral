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
    <header className="sticky top-0 z-40 border-b border-[#1B0E0D] bg-[#E3E2DE]/95 backdrop-blur-sm">
      <div className="container-editorial flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center border border-transparent text-[#1B0E0D] transition-colors hover:border-[#1B0E0D] hover:bg-white lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Logo />
        </div>

        <DesktopNavigation />

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? 'Close search bar' : 'Search products'}
            aria-expanded={searchOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-transparent text-[#1B0E0D] transition-colors duration-300 hover:border-[#1B0E0D] hover:bg-white cursor-pointer"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          {user?.role === 'ADMIN' && (
            <Link
              to={ROUTES.ADMIN}
              aria-label="Admin Console"
              title="Admin Console"
              className="hidden sm:inline-flex h-10 items-center gap-1.5 border border-[#1B0E0D] bg-white px-3 font-tech text-[10px] font-bold text-[#1B0E0D] transition-colors duration-300 hover:border-[#C72A09] hover:text-[#C72A09]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#C72A09]" aria-hidden="true" />
              <span>ADMIN</span>
            </Link>
          )}

          <Link
            to={isAuthenticated ? ROUTES.ACCOUNT : ROUTES.LOGIN}
            aria-label={isAuthenticated ? 'My Account' : 'Sign In'}
            className="inline-flex h-10 items-center gap-2 border border-transparent px-2.5 text-[#1B0E0D] transition-colors duration-300 hover:border-[#1B0E0D] hover:bg-white"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline font-tech text-[10px] font-bold">
              {isAuthenticated && user ? user.fullName.split(' ')[0] : 'ACCOUNT'}
            </span>
          </Link>

          <Link
            to={ROUTES.WISHLIST}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center border border-transparent text-[#1B0E0D] transition-colors duration-300 hover:border-[#1B0E0D] hover:bg-white"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-[#C72A09] px-1 font-tech text-[9px] font-bold text-[#E3E2DE] tabular-nums">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative inline-flex h-10 items-center gap-2 border border-[#1B0E0D] bg-[#1B0E0D] px-3 text-[#E3E2DE] transition-colors duration-300 hover:border-[#C72A09] hover:bg-[#C72A09] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="font-tech text-[11px] font-bold tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#1B0E0D] bg-[#E3E2DE] py-4">
          <div className="container-editorial">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Sitewide product search"
              className="mx-auto flex max-w-2xl items-center gap-0"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#594D4A]"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH ARCHIVE / APPAREL / AUDIO / STONEWARE..."
                  aria-label="Search catalog"
                  className="h-11 w-full border border-[#1B0E0D] bg-white pl-10 pr-4 font-tech text-xs text-[#1B0E0D] placeholder:text-[#6E625F] focus:border-[#C72A09] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 border border-l-0 border-[#1B0E0D] bg-[#C72A09] px-6 font-tech text-[11px] font-bold text-[#E3E2DE] transition-colors duration-300 hover:bg-[#1B0E0D] cursor-pointer"
              >
                SEARCH
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
