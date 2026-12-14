import { useState } from 'react';
import { APP_CONFIG } from '@/constants';
import { useAuthStore, useUIStore } from '@/store';
import { formatCurrency } from '@/utils';
import { Badge, Button, Input } from '@/components/ui';

export function AdminSettingsPage() {
  const user = useAuthStore((state) => state.user);
  const notify = useUIStore((state) => state.notify);

  const [storeTitle, setStoreTitle] = useState(APP_CONFIG.appName);
  const [compactTables, setCompactTables] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    notify(
      'success',
      'Preferences saved',
      'Admin UI preferences updated for this session.',
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
          Configuration
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
          Admin Settings
        </h1>
      </div>

      <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
            Administrator Identity
          </h2>
          <Badge variant="charcoal">{user?.role ?? 'ADMIN'}</Badge>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
              Name
            </dt>
            <dd className="mt-1 font-medium">{user?.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-[var(--color-muted-text)]">
              Email
            </dt>
            <dd className="mt-1 font-medium">{user?.email}</dd>
          </div>
        </dl>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-6 space-y-5"
      >
        <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
          Storefront & API Integration Status
        </h2>

        <Input
          label="Storefront Display Name"
          value={storeTitle}
          onChange={(e) => setStoreTitle(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-[var(--radius-sm)] bg-[var(--color-warm-ivory)]/75 p-4 text-xs">
          <div>
            <span className="text-[var(--color-muted-text)]">API Base URL</span>
            <p className="mt-1 font-mono font-semibold text-[var(--color-charcoal)] break-all">
              {APP_CONFIG.apiBaseUrl}
            </p>
          </div>
          <div>
            <span className="text-[var(--color-muted-text)]">Data Mode</span>
            <p className="mt-1 font-semibold text-[var(--color-charcoal)]">
              {APP_CONFIG.useMockApi ? 'Mock API Adapter (VITE_USE_MOCK_API=true)' : 'Live Backend API'}
            </p>
          </div>
          <div>
            <span className="text-[var(--color-muted-text)]">Free Shipping Threshold</span>
            <p className="mt-1 font-semibold tabular-nums">
              {formatCurrency(APP_CONFIG.freeShippingThreshold)}
            </p>
          </div>
          <div>
            <span className="text-[var(--color-muted-text)]">Low-Stock Warning Threshold</span>
            <p className="mt-1 font-semibold tabular-nums">
              {APP_CONFIG.lowStockThreshold} units
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[var(--color-charcoal)] cursor-pointer">
          <input
            type="checkbox"
            checked={compactTables}
            onChange={(e) => setCompactTables(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-charcoal)]"
          />
          <span>Prefer compact table density in admin console</span>
        </label>

        <Button type="submit" variant="primary">
          Save Preferences
        </Button>
      </form>
    </div>
  );
}
