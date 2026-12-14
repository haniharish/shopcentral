import { APP_CONFIG } from '@/constants';
import { apiClient } from '@/services/api/client';
import { getMockDb, saveMockDb, simulateMockLatency } from '@/services/mock/mockDb';
import type {
  BackendPagedResponse,
  CartItem,
  CreateOrderPayload,
  Order,
  OrderItemSnapshot,
  User,
} from '@/types';

export const orderService = {
  async createOrder(
    payload: CreateOrderPayload,
    cartItems: CartItem[],
    currentUser: User,
  ): Promise<Order> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<Order>('/orders', payload);
      return data;
    }

    await simulateMockLatency(360);

    if (cartItems.length === 0) {
      throw {
        status: 400,
        code: 'EMPTY_CART',
        message: 'Your shopping bag is empty.',
      };
    }

    if (payload.paymentMethod === 'ONLINE_GATEWAY_PENDING') {
      throw {
        status: 422,
        code: 'PAYMENT_PROVIDER_UNCONFIGURED',
        message:
          'Online payment provider integration is pending backend setup. Please choose Cash on Delivery or Demo Card.',
      };
    }

    const db = getMockDb();

    // Authoritative server-side stock and price verification simulation
    const verifiedItems: OrderItemSnapshot[] = [];
    const updatedProducts = [...db.products];

    for (const cartEntry of cartItems) {
      const prodIndex = updatedProducts.findIndex((p) => p.id === cartEntry.productId);
      if (prodIndex === -1) {
        throw {
          status: 404,
          code: 'PRODUCT_NOT_FOUND',
          message: `Product ${cartEntry.product.name} is no longer available.`,
        };
      }

      const authoritativeProduct = updatedProducts[prodIndex];
      if (authoritativeProduct.stock < cartEntry.quantity) {
        throw {
          status: 409,
          code: 'INSUFFICIENT_STOCK',
          message: `Only ${authoritativeProduct.stock} units of ${authoritativeProduct.name} remain in stock.`,
        };
      }

      updatedProducts[prodIndex] = {
        ...authoritativeProduct,
        stock: authoritativeProduct.stock - cartEntry.quantity,
      };

      const lineTotal = Number((authoritativeProduct.price * cartEntry.quantity).toFixed(2));
      verifiedItems.push({
        id: `oi-${Date.now()}-${cartEntry.productId}`,
        productId: authoritativeProduct.id,
        productName: authoritativeProduct.name,
        productSlug: authoritativeProduct.slug,
        productImage: authoritativeProduct.images[0] || '',
        quantity: cartEntry.quantity,
        unitPriceSnapshot: authoritativeProduct.price,
        lineTotal,
      });
    }

    const subtotal = Number(
      verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2),
    );
    const shippingFee =
      payload.deliveryMethod === 'EXPRESS'
        ? APP_CONFIG.expressShippingFee
        : subtotal >= APP_CONFIG.freeShippingThreshold
          ? 0
          : APP_CONFIG.standardShippingFee;

    const promoDiscount =
      payload.promoCode?.trim().toUpperCase() === 'WELCOME10'
        ? Number((subtotal * 0.1).toFixed(2))
        : 0;

    const total = Number(Math.max(0, subtotal + shippingFee - promoDiscount).toFixed(2));
    const now = new Date().toISOString();
    const orderNumber = `SC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: currentUser.id,
      customerName: payload.shippingAddress.fullName,
      customerEmail: payload.shippingAddress.email,
      status: 'CONFIRMED',
      paymentMethod: payload.paymentMethod,
      deliveryMethod: payload.deliveryMethod,
      items: verifiedItems,
      shippingAddress: payload.shippingAddress,
      subtotal,
      shippingFee,
      discountAmount: promoDiscount,
      total,
      createdAt: now,
      updatedAt: now,
      notes: payload.notes,
    };

    saveMockDb({
      ...db,
      products: updatedProducts,
      orders: [newOrder, ...db.orders],
    });

    return newOrder;
  },

  async getMyOrders(userId: string, signal?: AbortSignal): Promise<Order[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<BackendPagedResponse<Order>>('/orders', {
        params: { page: 0, size: 50 },
        signal,
      });
      return data.content;
    }

    await simulateMockLatency(160);
    const db = getMockDb();
    return db.orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getOrderById(orderId: string, userId: string, signal?: AbortSignal): Promise<Order> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<Order>(`/orders/${encodeURIComponent(orderId)}`, {
        signal,
      });
      return data;
    }

    await simulateMockLatency(140);
    const db = getMockDb();
    const found = db.orders.find(
      (order) =>
        (order.id === orderId || order.orderNumber === orderId) && order.userId === userId,
    );
    if (!found) {
      throw new Error('Order not found or unauthorized.');
    }
    return found;
  },

  async cancelOrder(orderId: string, userId: string): Promise<Order> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<Order>(`/orders/${encodeURIComponent(orderId)}/cancel`);
      return data;
    }

    await simulateMockLatency(180);
    const db = getMockDb();
    const idx = db.orders.findIndex((o) => o.id === orderId && o.userId === userId);
    if (idx === -1) {
      throw new Error('Order not found.');
    }
    const updated: Order = {
      ...db.orders[idx],
      status: 'CANCELLED',
      updatedAt: new Date().toISOString(),
    };
    const nextOrders = [...db.orders];
    nextOrders[idx] = updated;
    saveMockDb({ ...db, orders: nextOrders });
    return updated;
  },
};
