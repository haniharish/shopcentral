import { APP_CONFIG } from '@/constants';
import { apiClient } from '@/services/api/client';
import type { Product } from '@/types';

export const wishlistService = {
  async getWishlist(): Promise<Product[]> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock wishlist uses local Zustand store');
    }
    const { data } = await apiClient.get<Product[]>('/wishlist');
    return data;
  },

  async addItem(productId: string): Promise<Product[]> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock wishlist uses local Zustand store');
    }
    const { data } = await apiClient.post<Product[]>('/wishlist/items', { productId });
    return data;
  },

  async removeItem(productId: string): Promise<Product[]> {
    if (APP_CONFIG.useMockApi) {
      throw new Error('Mock wishlist uses local Zustand store');
    }
    const { data } = await apiClient.delete<Product[]>(
      `/wishlist/items/${encodeURIComponent(productId)}`,
    );
    return data;
  },
};
