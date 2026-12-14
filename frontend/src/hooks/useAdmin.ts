import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/admin/adminService';

export const adminKeys = {
  dashboard: ['admin', 'dashboard'] as const,
  products: ['admin', 'products'] as const,
  productDetail: (id: string) => ['admin', 'products', id] as const,
  categories: ['admin', 'categories'] as const,
  orders: ['admin', 'orders'] as const,
  orderDetail: (id: string) => ['admin', 'orders', id] as const,
  inventory: ['admin', 'inventory'] as const,
  customers: ['admin', 'customers'] as const,
};

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: adminKeys.dashboard,
    queryFn: () => adminService.getDashboardStats(),
  });
}

export function useAdminProductsQuery() {
  return useQuery({
    queryKey: adminKeys.products,
    queryFn: () => adminService.getProducts(),
  });
}

export function useAdminProductDetailQuery(id: string | undefined) {
  return useQuery({
    queryKey: adminKeys.productDetail(id ?? ''),
    queryFn: () => adminService.getProductById(id!),
    enabled: Boolean(id),
  });
}

export function useAdminCategoriesQuery() {
  return useQuery({
    queryKey: adminKeys.categories,
    queryFn: () => adminService.getCategories(),
  });
}

export function useAdminOrdersQuery() {
  return useQuery({
    queryKey: adminKeys.orders,
    queryFn: () => adminService.getOrders(),
  });
}

export function useAdminOrderDetailQuery(id: string | undefined) {
  return useQuery({
    queryKey: adminKeys.orderDetail(id ?? ''),
    queryFn: () => adminService.getOrderById(id!),
    enabled: Boolean(id),
  });
}

export function useAdminInventoryQuery() {
  return useQuery({
    queryKey: adminKeys.inventory,
    queryFn: () => adminService.getInventory(),
  });
}

export function useAdminCustomersQuery() {
  return useQuery({
    queryKey: adminKeys.customers,
    queryFn: () => adminService.getCustomers(),
  });
}
