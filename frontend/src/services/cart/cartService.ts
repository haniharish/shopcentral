import { APP_CONFIG } from '@/constants';
import { apiClient } from '@/services/api/client';
import type { AddToCartPayload, Cart, UpdateCartItemPayload } from '@/types';

export const cartService = {
  async getCart(): Promise<Cart> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock cart uses local Zustand store');
    }
    const { data } = await apiClient.get<Cart>('/cart');
    return data;
  },

  async addItem(payload: AddToCartPayload): Promise<Cart> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock cart uses local Zustand store');
    }
    const { data } = await apiClient.post<Cart>('/cart/items', payload);
    return data;
  },

  async updateItem(payload: UpdateCartItemPayload): Promise<Cart> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock cart uses local Zustand store');
    }
    const { data } = await apiClient.patch<Cart>(
      `/cart/items/${encodeURIComponent(payload.itemId)}`,
      { quantity: payload.quantity },
    );
    return data;
  },

  async removeItem(itemId: string): Promise<Cart> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock cart uses local Zustand store');
    }
    const { data } = await apiClient.delete<Cart>(
      `/cart/items/${encodeURIComponent(itemId)}`,
    );
    return data;
  },

  async clearCart(): Promise<Cart> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock cart uses local Zustand store');
    }
    const { data } = await apiClient.delete<Cart>('/cart');
    return data;
  },
};
