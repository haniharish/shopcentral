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
            className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5 transition-colors hover:border-[var(--color-charcoal)]"
          >
            <div className="flex items-center justify-between text-[var(--color-muted-text)]">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">Orders</span>
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium tabular-nums text-[var(--color-charcoal)]">
              {orders.length}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted-text)]">View order history →</p>
          </Link>

          <Link
            to={ROUTES.ACCOUNT_ADDRESSES}
            className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5 transition-colors hover:border-[var(--color-charcoal)]"
          >
            <div className="flex items-center justify-between text-[var(--color-muted-text)]">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">Addresses</span>
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium tabular-nums text-[var(--color-charcoal)]">
              {addressCount}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted-text)]">Manage shipping book →</p>
          </Link>

          <Link
            to={ROUTES.WISHLIST}
            className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-5 transition-colors hover:border-[var(--color-charcoal)]"
          >
            <div className="flex items-center justify-between text-[var(--color-muted-text)]">
              <span className="text-xs font-semibold uppercase tracking-[0.1em]">Wishlist</span>
              <Heart className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium tabular-nums text-[var(--color-charcoal)]">
              {wishlistCount}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted-text)]">Saved items →</p>
          </Link>
        </div>

        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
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
