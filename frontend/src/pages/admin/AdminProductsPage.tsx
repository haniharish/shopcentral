import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ROUTES, buildAdminProductEditPath } from '@/constants';
import { adminKeys, productKeys, useAdminCategoriesQuery, useAdminProductsQuery } from '@/hooks';
import { adminService } from '@/services/admin/adminService';
import { getErrorMessage } from '@/services/api/error';
import { useUIStore } from '@/store';
import type { Product, ProductStatus } from '@/types';
import { formatCurrency } from '@/utils';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Pagination,
  Select,
  Skeleton,
} from '@/components/ui';
import { ProductImage } from '@/components/product';

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const notify = useUIStore((state) => state.notify);
  const { data: products = [], isLoading } = useAdminProductsQuery();
  const { data: categories = [] } = useAdminCategoriesQuery();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProductStatus>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'price-asc' | 'stock-asc'>('newest');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const pageSize = 8;

  const filtered = useMemo(() => {
    let list = [...products];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
      );
    }
    if (categoryFilter !== 'all') {
      list = list.filter((p) => p.categoryId === categoryFilter);
    }
    if (statusFilter !== 'ALL') {
      list = list.filter((p) => p.status === statusFilter);
    }

    switch (sortBy) {
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'stock-asc':
        list.sort((a, b) => a.stock - b.stock);
        break;
      case 'newest':
      default:
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return list;
  }, [products, search, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await adminService.deleteProduct(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: adminKeys.products });
      await queryClient.invalidateQueries({ queryKey: adminKeys.dashboard });
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      notify('info', 'Product removed', `${deleteTarget.name} was deleted from catalog.`);
    } catch (err) {
      notify('error', 'Failed to delete product', getErrorMessage(err));
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-terracotta-text)]">
            Catalog Administration
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-[var(--color-charcoal)]">
            Products
          </h1>
        </div>
        <Link to={ROUTES.ADMIN_PRODUCTS_NEW}>
          <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />}>
            Add Product
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-text)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or SKU..."
            aria-label="Search admin products"
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white pl-9 pr-3 text-sm focus:border-[var(--color-charcoal)] focus:outline-none"
          />
        </div>

        <Select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { label: 'All Departments', value: 'all' },
            ...categories.map((c) => ({ label: c.name, value: c.id })),
          ]}
        />

        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'ALL' | ProductStatus);
            setPage(1);
          }}
          options={[
            { label: 'All Statuses', value: 'ALL' },
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Draft', value: 'DRAFT' },
            { label: 'Archived', value: 'ARCHIVED' },
          ]}
        />

        <Select
          aria-label="Sort products"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          options={[
            { label: 'Sort: Newest', value: 'newest' },
            { label: 'Sort: Name A–Z', value: 'name' },
            { label: 'Sort: Price Low–High', value: 'price-asc' },
            { label: 'Sort: Lowest Stock', value: 'stock-asc' },
          ]}
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : paginated.length === 0 ? (
        <EmptyState
          title="No products match your filter"
          description="Adjust your search or status filters, or create a new product listing."
          action={
            <Link to={ROUTES.ADMIN_PRODUCTS_NEW}>
              <Button variant="primary">Create Product</Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-warm-ivory)]/50 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-text)]">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paginated.map((product) => (
                <tr key={product.id} className="hover:bg-[var(--color-warm-ivory)]/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 shrink-0">
                        <ProductImage
                          src={product.images[0]}
                          alt={product.name}
                          aspectClassName="aspect-square"
                          className="rounded-[var(--radius-xs)] border border-[var(--color-border)]"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--color-charcoal)]">{product.name}</p>
                        <p className="text-xs text-[var(--color-muted-text)]">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-muted-text)]">
                    {product.categoryName}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <Badge
                      variant={
                        product.stock === 0 ? 'danger' : product.stock <= 8 ? 'warning' : 'neutral'
                      }
                    >
                      {product.stock} units
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        product.status === 'ACTIVE'
                          ? 'success'
                          : product.status === 'DRAFT'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {product.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        to={buildAdminProductEditPath(product.id)}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] text-[var(--color-charcoal)] hover:border-[var(--color-charcoal)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete product?"
        description={`Remove "${deleteTarget?.name}" permanently from the catalog?`}
        confirmLabel="Delete Product"
        isLoading={isDeleting}
      />
    </div>
  );
}
