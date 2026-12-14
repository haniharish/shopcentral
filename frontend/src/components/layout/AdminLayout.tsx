import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  Boxes,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Bell,
} from 'lucide-react';
import { ROUTES } from '@/constants';
import { authService } from '@/services/auth/authService';
import { useAuthStore, useCartStore, useUIStore, useWishlistStore } from '@/store';
import { Logo } from '@/components/common';
import { ToastContainer } from '@/components/ui';
import { cn } from '@/utils';

const ADMIN_NAV_LINKS = [
  { label: 'Dashboard', to: ROUTES.ADMIN, icon: LayoutDashboard, end: true },
  { label: 'Products', to: ROUTES.ADMIN_PRODUCTS, icon: Package },
  { label: 'Categories', to: ROUTES.ADMIN_CATEGORIES, icon: Tags },
  { label: 'Orders', to: ROUTES.ADMIN_ORDERS, icon: ClipboardList },
  { label: 'Inventory', to: ROUTES.ADMIN_INVENTORY, icon: Boxes },
  { label: 'Customers', to: ROUTES.ADMIN_CUSTOMERS, icon: Users },
  { label: 'Settings', to: ROUTES.ADMIN_SETTINGS, icon: Settings },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
    notify('info', 'Signed out', 'You have exited the ShopCentral Admin Console.');
    navigate(ROUTES.LOGIN);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--color-charcoal)] text-[var(--color-warm-ivory)]">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Logo variant="light" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="rounded-sm p-1 text-white/70 hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-4">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-gold)]">
            Merchant Operations
          </p>
          <nav aria-label="Admin Navigation" className="mt-3 flex flex-col gap-1">
            {ADMIN_NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--color-terracotta)] text-white'
                        : 'text-[var(--color-warm-ivory)]/80 hover:bg-white/8 hover:text-white',
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-[var(--color-warm-ivory)]/75 hover:bg-white/8 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Storefront</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-[#f2a69e] hover:bg-white/8 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--color-warm-ivory)] text-[var(--color-dark-text)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-border)] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-charcoal)] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-text)]">
                ShopCentral Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                notify('info', 'Inventory alerts', 'Low-stock items are highlighted in Inventory.')
              }
              aria-label="Admin notifications"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-charcoal)] hover:bg-[var(--color-warm-ivory)] cursor-pointer"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-warm-ivory)]/60 px-3 py-1.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-charcoal)] text-[11px] font-semibold text-[var(--color-warm-ivory)]">
                {user?.fullName?.charAt(0).toUpperCase() ?? 'A'}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-[var(--color-charcoal)]">
                  {user?.fullName ?? 'Administrator'}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted-text)]">
                  {user?.role ?? 'ADMIN'}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
