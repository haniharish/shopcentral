import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  ClipboardList,
  IndianRupee,
  Package,
  Users,
} from 'lucide-react';
import { ROUTES, buildAdminOrderDetailPath, buildAdminProductEditPath } from '@/constants';
import {
  useAdminDashboardQuery,
  useAdminInventoryQuery,
  useAdminOrdersQuery,
} from '@/hooks';
import { formatCurrency, formatDate } from '@/utils';
import { Badge, Button, Skeleton } from '@/components/ui';

export function AdminDashboardPage() {
  const { data: stats, isLoading: statsLoading } = useAdminDashboardQuery();
  const { data: orders = [] } = useAdminOrdersQuery();
  const { data: inventoryData } = useAdminInventoryQuery();

  const lowStockItems = (inventoryData?.records ?? []).filter(
    (item) => item.status !== 'IN_STOCK',
  );
  const recentOrders = orders.slice(0, 5);
  const maxRevenue = Math.max(
    1,
    ...(stats?.salesSeries.map((point) => point.revenue) ?? [1]),
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-[#1B0E0D] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-tech text-[10px] font-bold text-[#C72A09]">
            ADMINISTRATION // STORE OVERVIEW
          </p>
          <h1 className="mt-1 font-editorial text-4xl sm:text-5xl font-bold uppercase text-[#1B0E0D]">
            Merchant Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {stats?.isDemoData && <Badge variant="gold">Demo Dataset Active</Badge>}
          <Link to={ROUTES.ADMIN_PRODUCTS_NEW}>
            <Button variant="accent" size="sm">
              Add New Product
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      {statsLoading || !stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="border border-[#1B0E0D] bg-white p-5 transition-colors duration-300 hover:border-[#C72A09]">
            <div className="flex items-center justify-between text-[#594D4A]">
              <span className="font-tech text-[10px] font-bold">Products</span>
              <Package className="h-4 w-4 text-[#1B0E0D]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#1B0E0D]">
              {stats.totalProducts}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#594D4A] tabular-nums">
              {stats.activeProducts} active listings
            </p>
          </div>

          <div className="border border-[#1B0E0D] bg-white p-5 transition-colors duration-300 hover:border-[#C72A09]">
            <div className="flex items-center justify-between text-[#594D4A]">
              <span className="font-tech text-[10px] font-bold">Orders</span>
              <ClipboardList className="h-4 w-4 text-[#C72A09]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#1B0E0D]">
              {stats.totalOrders}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#594D4A]">Recorded in storefront</p>
          </div>

          <div className="border border-[#1B0E0D] bg-white p-5 transition-colors duration-300 hover:border-[#C72A09]">
            <div className="flex items-center justify-between text-[#594D4A]">
              <span className="font-tech text-[10px] font-bold">Customers</span>
              <Users className="h-4 w-4 text-[#61220F]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#1B0E0D]">
              {stats.totalCustomers}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#594D4A]">Registered profiles</p>
          </div>

          <div className="border border-[#1B0E0D] bg-[#1B0E0D] p-5 text-[#E3E2DE]">
            <div className="flex items-center justify-between text-[#31EF07]">
              <span className="font-tech text-[10px] font-bold">Order Revenue</span>
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#E3E2DE]">
              {formatCurrency(stats.totalRevenue)}
            </p>
            <p className="mt-1 font-tech text-[10px] text-[#E3E2DE]/70">
              {stats.isDemoData ? 'Demo orders total' : 'Net confirmed orders'}
            </p>
          </div>
        </div>
      )}

      {/* Sales Series & Order Status Distribution */}
      {stats && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 border border-[#1B0E0D] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9D9D9] pb-4">
              <div>
                <h2 className="font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">
                  Monthly Sales Trend
                </h2>
                <p className="font-tech text-[10px] text-[#594D4A]">
                  {stats.isDemoData
                    ? 'Illustrative demo sales series combined with live session orders'
                    : 'Gross merchandise revenue'}
                </p>
              </div>
              <Badge variant="neutral">6-Month View</Badge>
            </div>

            <div className="mt-6 flex h-52 items-end gap-3 sm:gap-5 pt-4">
              {stats.salesSeries.map((point) => {
                const heightPct = Math.max(10, Math.round((point.revenue / maxRevenue) * 100));
                return (
                  <div key={point.label} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono text-[10px] font-bold tabular-nums text-[#594D4A]">
                      {formatCurrency(point.revenue)}
                    </span>
                    <div
                      className="w-full max-w-[44px] bg-[#1B0E0D] transition-colors duration-300 hover:bg-[#C72A09]"
                      style={{ height: `${heightPct}%` }}
                      title={`${point.label}: ${formatCurrency(point.revenue)} (${point.orders} orders)`}
                    />
                    <span className="font-tech text-[10px] font-bold text-[#1B0E0D]">
                      {point.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#1B0E0D] bg-white p-6">
            <div className="border-b border-[#D9D9D9] pb-4">
              <h2 className="font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">
                Order Status Breakdown
              </h2>
              <p className="font-tech text-[10px] text-[#594D4A]">
                Distribution across fulfillment stages
              </p>
            </div>

            <div className="mt-5 space-y-3.5">
              {Object.entries(stats.orderStatusBreakdown).map(([status, count]) => {
                const pct =
                  stats.totalOrders > 0 ? Math.round((count / stats.totalOrders) * 100) : 0;
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-tech text-[10px] font-bold text-[#1B0E0D]">{status}</span>
                      <span className="font-mono text-[11px] tabular-nums text-[#594D4A]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden bg-[#DCDAD4]">
                      <div
                        className="h-full bg-[#C72A09] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
              Recent Orders
            </h2>
            <Link
              to={ROUTES.ADMIN_ORDERS}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-terracotta-text)] hover:underline"
            >
              <span>All Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                  <th className="py-2.5 pr-4">Order</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4">
                      <Link
                        to={buildAdminOrderDetailPath(order.id)}
                        className="font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)] tabular-nums"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-[11px] text-[var(--color-muted-text)]">
                        {formatDate(order.createdAt)}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--color-charcoal)]">
                      {order.customerName}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={order.status === 'DELIVERED' ? 'success' : 'sage'}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right font-semibold tabular-nums">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
              <h2 className="font-editorial text-2xl font-medium text-[var(--color-charcoal)]">
                Low-Stock Watchlist
              </h2>
            </div>
            <Link
              to={ROUTES.ADMIN_INVENTORY}
              className="text-xs font-semibold text-[var(--color-terracotta-text)] hover:underline"
            >
              Manage →
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--color-muted-text)]">
              <Boxes className="mx-auto mb-2 h-6 w-6 text-[var(--color-sage-deep)]" />
              All catalog items are comfortably stocked.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--color-border)]">
              {lowStockItems.map((item) => (
                <li key={item.productId} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={buildAdminProductEditPath(item.productId)}
                      className="block truncate text-sm font-medium text-[var(--color-charcoal)] hover:text-[var(--color-terracotta-text)]"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[var(--color-muted-text)]">{item.sku}</p>
                  </div>
                  <Badge variant={item.currentStock === 0 ? 'danger' : 'warning'}>
                    {item.currentStock === 0 ? 'Out of stock' : `${item.currentStock} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
