import { APP_CONFIG } from '@/constants';
import { apiClient } from '@/services/api/client';
import {
  getMockCustomersSummary,
  getMockDb,
  saveMockDb,
  simulateMockLatency,
} from '@/services/mock/mockDb';
import type {
  AdminCustomerSummary,
  AdminDashboardStats,
  BackendPagedResponse,
  Category,
  InventoryAdjustmentLog,
  InventoryRecord,
  Order,
  OrderStatus,
  Product,
  ProductFormPayload,
} from '@/types';
import { slugify } from '@/utils';

export const adminService = {
  async getDashboardStats(): Promise<AdminDashboardStats> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<AdminDashboardStats>('/admin/dashboard');
      return data;
    }

    await simulateMockLatency(180);
    const db = getMockDb();
    const customers = getMockCustomersSummary();

    const breakdown: Record<OrderStatus, number> = {
      PENDING: 0,
      CONFIRMED: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };

    let revenue = 0;
    for (const order of db.orders) {
      breakdown[order.status] = (breakdown[order.status] ?? 0) + 1;
      if (order.status !== 'CANCELLED') {
        revenue += order.total;
      }
    }

    const lowStockCount = db.products.filter(
      (p) => p.stock <= APP_CONFIG.lowStockThreshold,
    ).length;

    return {
      totalProducts: db.products.length,
      activeProducts: db.products.filter((p) => p.status === 'ACTIVE').length,
      totalOrders: db.orders.length,
      totalCustomers: customers.length,
      totalRevenue: Number(revenue.toFixed(2)),
      lowStockCount,
      isDemoData: true,
      orderStatusBreakdown: breakdown,
      salesSeries: [
        { label: 'Jul', revenue: 1420, orders: 7 },
        { label: 'Aug', revenue: 1890, orders: 9 },
        { label: 'Sep', revenue: 1650, orders: 8 },
        { label: 'Oct', revenue: 2340, orders: 11 },
        { label: 'Nov', revenue: 2980, orders: 14 },
        {
          label: 'Dec',
          revenue: Number(Math.max(1200, revenue).toFixed(0)),
          orders: Math.max(4, db.orders.length),
        },
      ],
    };
  },

  async getProducts(): Promise<Product[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<BackendPagedResponse<Product>>('/admin/products', {
        params: { page: 0, size: 50 },
      });
      return data.content;
    }
    await simulateMockLatency(140);
    return getMockDb().products;
  },

  async getProductById(id: string): Promise<Product> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<Product>(`/admin/products/${encodeURIComponent(id)}`);
      return data;
    }
    await simulateMockLatency(120);
    const found = getMockDb().products.find((p) => p.id === id);
    if (!found) throw new Error('Product not found');
    return found;
  },

  async createProduct(payload: ProductFormPayload): Promise<Product> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<Product>('/admin/products', payload);
      return data;
    }

    await simulateMockLatency(220);
    const db = getMockDb();
    const category = db.categories.find((c) => c.id === payload.categoryId) ?? db.categories[0];
    const id = `prod-${Date.now()}`;
    const newProduct: Product = {
      id,
      name: payload.name.trim(),
      slug: `${slugify(payload.name)}-${id.slice(-4)}`,
      shortDescription:
        payload.shortDescription?.trim() || payload.description.trim().slice(0, 110),
      description: payload.description.trim(),
      price: Number(payload.price),
      originalPrice: payload.originalPrice ? Number(payload.originalPrice) : undefined,
      categoryId: category.id,
      categoryName: category.name,
      categorySlug: category.slug,
      stock: Number(payload.stock),
      sku: payload.sku?.trim() || `SC-${Date.now().toString().slice(-5)}`,
      images: payload.images.length > 0 ? payload.images : ['/images/prod-stoneware-pitcher.jpg'],
      createdAt: new Date().toISOString(),
      status: payload.status,
      featured: Boolean(payload.featured),
      newArrival: true,
      specifications: [{ label: 'Department', value: category.name }],
    };

    saveMockDb({
      ...db,
      products: [newProduct, ...db.products],
    });
    return newProduct;
  },

  async updateProduct(id: string, payload: ProductFormPayload): Promise<Product> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put<Product>(
        `/admin/products/${encodeURIComponent(id)}`,
        payload,
      );
      return data;
    }

    await simulateMockLatency(220);
    const db = getMockDb();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Product not found');

    const category =
      db.categories.find((c) => c.id === payload.categoryId) ?? db.categories[0];

    const updated: Product = {
      ...db.products[idx],
      name: payload.name.trim(),
      shortDescription:
        payload.shortDescription?.trim() || payload.description.trim().slice(0, 110),
      description: payload.description.trim(),
      categoryId: category.id,
      categoryName: category.name,
      categorySlug: category.slug,
      price: Number(payload.price),
      originalPrice: payload.originalPrice ? Number(payload.originalPrice) : undefined,
      stock: Number(payload.stock),
      sku: payload.sku?.trim() || db.products[idx].sku,
      images: payload.images.length > 0 ? payload.images : db.products[idx].images,
      status: payload.status,
      featured: Boolean(payload.featured),
    };

    const nextProducts = [...db.products];
    nextProducts[idx] = updated;
    saveMockDb({ ...db, products: nextProducts });
    return updated;
  },

  async deleteProduct(id: string): Promise<void> {
    if (!APP_CONFIG.useMockApi) {
      await apiClient.delete(`/admin/products/${encodeURIComponent(id)}`);
      return;
    }

    await simulateMockLatency(180);
    const db = getMockDb();
    saveMockDb({
      ...db,
      products: db.products.filter((p) => p.id !== id),
    });
  },

  async getCategories(): Promise<Category[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<Category[]>('/admin/categories');
      return data;
    }

    await simulateMockLatency(100);
    const db = getMockDb();
    return db.categories.map((cat) => ({
      ...cat,
      productCount: db.products.filter((p) => p.categoryId === cat.id).length,
    }));
  },

  async saveCategory(input: {
    id?: string;
    name: string;
    description: string;
    imageUrl?: string;
  }): Promise<Category[]> {
    if (!APP_CONFIG.useMockApi) {
      if (input.id) {
        await apiClient.put<Category>(`/admin/categories/${encodeURIComponent(input.id)}`, {
          name: input.name,
          description: input.description,
          imageUrl: input.imageUrl,
        });
      } else {
        await apiClient.post<Category>('/admin/categories', {
          name: input.name,
          description: input.description,
          imageUrl: input.imageUrl,
        });
      }
      const { data } = await apiClient.get<Category[]>('/admin/categories');
      return data;
    }

    await simulateMockLatency(160);
    const db = getMockDb();
    const slug = slugify(input.name);
    let nextCategories: Category[];

    if (input.id) {
      nextCategories = db.categories.map((cat) =>
        cat.id === input.id
          ? {
              ...cat,
              name: input.name.trim(),
              slug,
              description: input.description.trim(),
              imageUrl: input.imageUrl?.trim() || cat.imageUrl,
            }
          : cat,
      );
    } else {
      const newCat: Category = {
        id: `cat-${Date.now()}`,
        name: input.name.trim(),
        slug,
        description: input.description.trim(),
        imageUrl: input.imageUrl?.trim() || '/images/cat-home.jpg',
        productCount: 0,
      };
      nextCategories = [...db.categories, newCat];
    }

    saveMockDb({ ...db, categories: nextCategories });
    return nextCategories;
  },

  async getOrders(): Promise<Order[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<BackendPagedResponse<Order>>('/admin/orders', {
        params: { page: 0, size: 50 },
      });
      return data.content;
    }
    await simulateMockLatency(150);
    return [...getMockDb().orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  async getOrderById(orderId: string): Promise<Order> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<Order>(`/admin/orders/${encodeURIComponent(orderId)}`);
      return data;
    }
    await simulateMockLatency(120);
    const found = getMockDb().orders.find((o) => o.id === orderId || o.orderNumber === orderId);
    if (!found) throw new Error('Order not found');
    return found;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.patch<Order>(
        `/admin/orders/${encodeURIComponent(orderId)}/status`,
        { status },
      );
      return data;
    }

    await simulateMockLatency(200);
    const db = getMockDb();
    const idx = db.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) throw new Error('Order not found');

    const updated: Order = {
      ...db.orders[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    const nextOrders = [...db.orders];
    nextOrders[idx] = updated;
    saveMockDb({ ...db, orders: nextOrders });
    return updated;
  },

  async getInventory(): Promise<{
    records: InventoryRecord[];
    logs: InventoryAdjustmentLog[];
  }> {
    if (!APP_CONFIG.useMockApi) {
      const [recordsRes, logsRes] = await Promise.all([
        apiClient.get<BackendPagedResponse<InventoryRecord>>('/admin/inventory', {
          params: { page: 0, size: 50 },
        }),
        apiClient.get<BackendPagedResponse<InventoryAdjustmentLog>>('/admin/inventory/adjustments', {
          params: { page: 0, size: 50 },
        }),
      ]);
      return {
        records: recordsRes.data.content,
        logs: logsRes.data.content,
      };
    }

    await simulateMockLatency(140);
    const db = getMockDb();
    const records: InventoryRecord[] = db.products.map((product) => ({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      categoryName: product.categoryName,
      currentStock: product.stock,
      lowStockThreshold: APP_CONFIG.lowStockThreshold,
      status:
        product.stock <= 0
          ? 'OUT_OF_STOCK'
          : product.stock <= APP_CONFIG.lowStockThreshold
            ? 'LOW_STOCK'
            : 'IN_STOCK',
      lastUpdated: product.createdAt,
    }));

    return {
      records,
      logs: db.inventoryLogs,
    };
  },

  async adjustInventory(
    productId: string,
    newStock: number,
    reason: string,
    updatedBy: string,
  ): Promise<void> {
    if (!APP_CONFIG.useMockApi) {
      await apiClient.patch(`/admin/inventory/${encodeURIComponent(productId)}`, {
        stock: newStock,
        reason,
      });
      return;
    }

    await simulateMockLatency(180);
    const db = getMockDb();
    const idx = db.products.findIndex((p) => p.id === productId);
    if (idx === -1) throw new Error('Product not found');

    const prev = db.products[idx].stock;
    const clampedStock = Math.max(0, Math.floor(newStock));
    const nextProducts = [...db.products];
    nextProducts[idx] = {
      ...nextProducts[idx],
      stock: clampedStock,
    };

    const logEntry: InventoryAdjustmentLog = {
      id: `inv-log-${Date.now()}`,
      productId,
      productName: nextProducts[idx].name,
      previousStock: prev,
      newStock: clampedStock,
      delta: clampedStock - prev,
      reason: reason.trim() || 'Manual stock adjustment',
      updatedBy,
      createdAt: new Date().toISOString(),
    };

    saveMockDb({
      ...db,
      products: nextProducts,
      inventoryLogs: [logEntry, ...db.inventoryLogs],
    });
  },

  async getCustomers(): Promise<AdminCustomerSummary[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<BackendPagedResponse<AdminCustomerSummary>>(
        '/admin/customers',
        { params: { page: 0, size: 50 } },
      );
      return data.content;
    }

    await simulateMockLatency(150);
    return getMockCustomersSummary();
  },
};
