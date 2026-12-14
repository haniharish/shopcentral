import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ClipboardList,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  User as UserIcon,
} from 'lucide-react';
import { ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { useAuthStore, useCartStore, useUIStore, useWishlistStore } from '@/store';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/navigation';
import { cn } from '@/utils';

const ACCOUNT_LINKS = [
  { label: 'Overview', to: ROUTES.ACCOUNT, icon: LayoutGrid, end: true },
  { label: 'My Profile', to: ROUTES.ACCOUNT_PROFILE, icon: UserIcon },
  { label: 'My Orders', to: ROUTES.ORDERS, icon: ClipboardList },
  { label: 'Addresses', to: ROUTES.ACCOUNT_ADDRESSES, icon: MapPin },
  { label: 'Wishlist', to: ROUTES.WISHLIST, icon: Heart },
];

export interface AccountShellProps {
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  children: ReactNode;
}

export function AccountShell({
  title,
  subtitle,
  breadcrumbs,
  children,
}: AccountShellProps) {
  const { user, clearAuth } = useAuthStore();
  const notify = useUIStore((state) => state.notify);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await authService.logout();
    clearAuth();
    useCartStore.getState().clearCart();
    useWishlistStore.getState().clearWishlist();
    queryClient.clear();
    notify('info', 'Signed out', 'You have signed out of your ShopCentral account.');
    navigate(ROUTES.HOME);
  };

  return (
    <section className="container-editorial py-10 lg:py-14">
      <Breadcrumbs items={breadcrumbs} />

      <div className="mt-6 border-b border-[var(--color-border)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
          Customer Portal
        </p>
        <h1 className="mt-1.5 font-editorial text-4xl font-medium text-[var(--color-charcoal)]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-[var(--color-muted-text)]">{subtitle}</p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <aside className="lg:col-span-3">
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-4">
            <div className="border-b border-[var(--color-border)] pb-4 mb-3 px-2">
              <p className="font-editorial text-lg font-medium text-[var(--color-charcoal)]">
                {user?.fullName}
              </p>
              <p className="truncate text-xs text-[var(--color-muted-text)]">{user?.email}</p>
            </div>

            <nav aria-label="Account Navigation" className="flex flex-col gap-1">
              {ACCOUNT_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)]'
                          : 'text-[var(--color-charcoal)] hover:bg-[var(--color-warm-ivory)]',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center gap-2.5 rounded-[var(--radius-sm)] border-t border-[var(--color-border)] px-3 pt-3 pb-2 text-left text-sm font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]/50 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}
