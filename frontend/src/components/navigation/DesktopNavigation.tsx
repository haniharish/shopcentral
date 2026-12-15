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

  const navItems = MAIN_NAV_ITEMS.filter((item) => item.label !== 'Home');

  return (
    <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
      {navItems.map((item) => {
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
                  'brutal-link inline-flex items-center gap-1 py-1.5 font-tech text-[11px] font-bold transition-colors cursor-pointer',
                  isCategoryActive
                    ? 'text-[#C72A09]'
                    : 'text-[#1B0E0D] hover:text-[#C72A09]',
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
                  className="absolute left-1/2 top-full z-40 w-[560px] -translate-x-1/2 pt-3"
                >
                  <div className="border border-[#1B0E0D] bg-[#E3E2DE] p-5 shadow-[6px_6px_0_#1B0E0D]">
                    <div className="mb-3 flex items-center justify-between border-b border-[#1B0E0D] pb-2.5">
                      <span className="font-tech text-[10px] font-bold text-[#61220F]">
                        SEASON 04 // DEPARTMENTS
                      </span>
                      <Link
                        to={ROUTES.CATEGORIES}
                        className="brutal-link inline-flex items-center gap-1 font-tech text-[10px] font-bold text-[#C72A09]"
                      >
                        ALL DEPARTMENTS
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORY_MENU_ITEMS.map((cat) => (
                        <Link
                          key={cat.slug}
                          role="menuitem"
                          to={buildCategoryPath(cat.slug)}
                          className="group border border-[#D9D9D9] bg-[#E3E2DE] p-3 transition-colors duration-300 hover:border-[#C72A09] hover:bg-white"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-editorial text-base font-bold uppercase tracking-tight text-[#1B0E0D] group-hover:text-[#C72A09]">
                              {cat.name}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 text-[#C72A09]"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="mt-1 text-xs text-[#594D4A]">{cat.tagline}</p>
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
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'brutal-link py-1.5 font-tech text-[11px] font-bold transition-colors',
                isActive ? 'text-[#C72A09]' : 'text-[#1B0E0D] hover:text-[#C72A09]',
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
