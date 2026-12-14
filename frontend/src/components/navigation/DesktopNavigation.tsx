import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { CATEGORY_MENU_ITEMS, MAIN_NAV_ITEMS, ROUTES, buildCategoryPath } from '@/constants';
import { cn } from '@/utils';

export function DesktopNavigation() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8">
      {MAIN_NAV_ITEMS.map((item) => {
        if (item.hasDropdown) {
          const isCategoryActive = pathname.startsWith('/categories') || pathname.startsWith('/shop/');
          return (
            <div
              key={item.label}
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                type="button"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className={cn(
                  'inline-flex items-center gap-1 py-2 text-[13px] font-medium uppercase tracking-[0.11em] transition-colors cursor-pointer',
                  isCategoryActive
                    ? 'text-[var(--color-terracotta-text)]'
                    : 'text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]',
                )}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform duration-200', dropdownOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  aria-label="Product categories"
                  className="absolute left-1/2 top-full z-40 w-[520px] -translate-x-1/2 pt-2"
                >
                  <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)] p-5 shadow-[var(--shadow-lg)]">
                    <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-text)]">
                        Curated Departments
                      </span>
                      <Link
                        to={ROUTES.CATEGORIES}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-terracotta-text)] hover:underline"
                      >
                        View all categories
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORY_MENU_ITEMS.map((cat) => (
                        <Link
                          key={cat.slug}
                          role="menuitem"
                          to={buildCategoryPath(cat.slug)}
                          className="group rounded-[var(--radius-sm)] p-2.5 transition-colors hover:bg-white"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-[var(--color-charcoal)] group-hover:text-[var(--color-terracotta-text)]">
                              {cat.name}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 text-[var(--color-terracotta)]"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--color-muted-text)]">{cat.tagline}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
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
                'relative py-2 text-[13px] font-medium uppercase tracking-[0.11em] transition-colors',
                isActive
                  ? 'text-[var(--color-terracotta-text)] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[var(--color-terracotta)]'
                  : 'text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]',
              )
            }
          >
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
