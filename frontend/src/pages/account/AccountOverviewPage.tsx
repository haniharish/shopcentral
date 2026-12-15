import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Heart, MapPin, User } from 'lucide-react';
import { ROUTES, buildOrderDetailPath } from '@/constants';
import { useMyOrdersQuery } from '@/hooks';
import { authService } from '@/services/auth/authService';
import { useAuthStore, useWishlistStore } from '@/store';
import { formatCurrency, formatDate } from '@/utils';
import { AccountShell } from '@/components/account/AccountShell';
import { Badge, Button } from '@/components/ui';

export function AccountOverviewPage() {
  const { user } = useAuthStore();
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const { data: orders = [] } = useMyOrdersQuery();
  const [addressCount, setAddressCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    authService
      .getAddresses(user.id)
      .then((list) => setAddressCount(list.length))
      .catch(() => setAddressCount(0));
  }, [user]);

  const latestOrder = orders[0];

  return (
    <AccountShell
      title={`Welcome, ${user?.fullName.split(' ')[0] ?? 'Member'}`}
      subtitle="Manage your personal details, shipping addresses, and order history."
      breadcrumbs={[{ label: 'Account' }]}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to={ROUTES.ORDERS}
            className="border border-[#1B0E0D] bg-white p-5 transition-colors duration-300 hover:border-[#C72A09]"
          >
            <div className="flex items-center justify-between text-[#594D4A]">
              <span className="font-tech text-[10px] font-bold">Orders</span>
              <ClipboardList className="h-4 w-4 text-[#C72A09]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#1B0E0D]">
              {orders.length}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#594D4A]">VIEW ORDER HISTORY →</p>
          </Link>

          <Link
            to={ROUTES.ACCOUNT_ADDRESSES}
            className="border border-[#1B0E0D] bg-white p-5 transition-colors duration-300 hover:border-[#C72A09]"
          >
            <div className="flex items-center justify-between text-[#594D4A]">
              <span className="font-tech text-[10px] font-bold">Addresses</span>
              <MapPin className="h-4 w-4 text-[#61220F]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#1B0E0D]">
              {addressCount}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#594D4A]">MANAGE SHIPPING BOOK →</p>
          </Link>

          <Link
            to={ROUTES.WISHLIST}
            className="border border-[#1B0E0D] bg-white p-5 transition-colors duration-300 hover:border-[#C72A09]"
          >
            <div className="flex items-center justify-between text-[#594D4A]">
              <span className="font-tech text-[10px] font-bold">Wishlist</span>
              <Heart className="h-4 w-4 text-[#C72A09]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#1B0E0D]">
              {wishlistCount}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#594D4A]">SAVED ITEMS →</p>
          </Link>
        </div>

        <div className="border border-[#1B0E0D] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#D9D9D9] pb-4">
            <h2 className="font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">
              Profile Snapshot
            </h2>
            <Link to={ROUTES.ACCOUNT_PROFILE}>
              <Button variant="outline" size="sm" leftIcon={<User className="h-3.5 w-3.5" />}>
                Edit Profile
              </Button>
            </Link>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                Name
              </dt>
              <dd className="mt-1 font-medium text-[var(--color-charcoal)]">{user?.fullName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                Email
              </dt>
              <dd className="mt-1 font-medium text-[var(--color-charcoal)]">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                Phone
              </dt>
              <dd className="mt-1 font-medium text-[var(--color-charcoal)]">
                {user?.phone || 'Not provided'}
              </dd>
            </div>
          </dl>
        </div>

        {latestOrder && (
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
                  Most Recent Order
                </h2>
                <p className="text-xs text-[var(--color-muted-text)]">
                  Placed {formatDate(latestOrder.createdAt)}
                </p>
              </div>
              <Badge variant="sage">{latestOrder.status}</Badge>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm">
                <p className="font-semibold text-[var(--color-charcoal)] tabular-nums">
                  {latestOrder.orderNumber}
                </p>
                <p className="text-xs text-[var(--color-muted-text)] tabular-nums">
                  {latestOrder.items.length} line{' '}
                  {latestOrder.items.length === 1 ? 'item' : 'items'} ·{' '}
                  {formatCurrency(latestOrder.total)}
                </p>
              </div>
              <Link to={buildOrderDetailPath(latestOrder.id)}>
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Inspect Order
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AccountShell>
  );
}
