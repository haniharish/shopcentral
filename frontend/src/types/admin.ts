import type { Order, OrderStatus } from './order';
import type { UserRole } from './auth';

export interface AdminSalesPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface AdminDashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders?: number;
  totalCustomers: number;
  totalRevenue: number;
  lowStockCount: number;
  isDemoData: boolean;
  orderStatusBreakdown: Record<OrderStatus, number>;
  recentOrders?: Order[];
  salesSeries: AdminSalesPoint[];
}

export interface InventoryRecord {
  productId: string;
  productName: string;
  sku: string;
  categoryName: string;
  currentStock: number;
  lowStockThreshold: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  lastUpdated: string;
}

export interface InventoryAdjustmentLog {
  id: string;
  productId: string;
  productName: string;
  previousStock: number;
  newStock: number;
  delta: number;
  reason: string;
  updatedBy: string;
  createdAt: string;
}

export interface AdminCustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
  lastOrderAt?: string;
}
