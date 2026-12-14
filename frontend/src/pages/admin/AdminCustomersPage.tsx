import { useMemo, useState } from 'react';
import { Search, User } from 'lucide-react';
import { useAdminCustomersQuery } from '@/hooks';
import type { AdminCustomerSummary } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { Button, EmptyState, Modal, Skeleton } from '@/components/ui';

export function AdminCustomersPage() {
  const { data: customers = [], isLoading } = useAdminCustomersQuery();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminCustomerSummary | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q),
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            Directory
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Customers
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-text)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name or email..."
            aria-label="Search customers"
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white pl-9 pr-3 text-sm focus:border-[var(--color-charcoal)] focus:outline-none"
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-56 w-full" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<User className="h-6 w-6" aria-hidden="true" />}
          title="No customers found"
          description="Customer accounts created via registration appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-warm-ivory)]/50 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--color-charcoal)]">{customer.fullName}</p>
                    <p className="text-xs text-[var(--color-muted-text)]">{customer.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-muted-text)]">
                    {formatDate(customer.createdAt)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{customer.orderCount}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {formatCurrency(customer.totalSpent)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="outline" size="sm" onClick={() => setSelected(customer)}>
                      Inspect
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.fullName ?? 'Customer Profile'}
        size="sm"
      >
        {selected && (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                Email
              </dt>
              <dd className="font-medium text-[var(--color-charcoal)]">{selected.email}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                Phone
              </dt>
              <dd className="font-medium text-[var(--color-charcoal)]">
                {selected.phone || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                Orders Placed
              </dt>
              <dd className="font-medium tabular-nums">{selected.orderCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
                Lifetime Spend
              </dt>
              <dd className="font-semibold tabular-nums">
                {formatCurrency(selected.totalSpent)}
              </dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
