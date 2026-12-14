import { APP_CONFIG } from '@/constants';
import { apiClient } from '@/services/api/client';
import { getMockDb, simulateMockLatency } from '@/services/mock/mockDb';
import type {
  BackendPagedResponse,
  Category,
  PaginatedResponse,
  Product,
  ProductQueryParams,
} from '@/types';

export const productService = {
  async getProducts(
    params: ProductQueryParams = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<Product>> {
    if (!APP_CONFIG.useMockApi) {
      const pageOneBased = Math.max(1, params.page ?? 1);
      const size = Math.max(1, params.pageSize ?? APP_CONFIG.defaultPageSize);
      const { data } = await apiClient.get<BackendPagedResponse<Product>>('/products', {
        params: {
          search: params.search || undefined,
          category: params.category && params.category !== 'all' ? params.category : undefined,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          inStockOnly: params.inStockOnly || undefined,
          featured: params.featured || undefined,
          sort: params.sort || undefined,
          page: pageOneBased - 1,
          size,
        },
        signal,
      });
      return {
        items: data.content,
        total: data.totalElements,
        page: data.page + 1,
        pageSize: data.size,
        totalPages: Math.max(1, data.totalPages),
      };
    }

    await simulateMockLatency(160);
    const db = getMockDb();
    let list = db.products.filter((p) => p.status === 'ACTIVE');

    if (params.category && params.category !== 'all') {
      const catTerm = params.category.toLowerCase();
      list = list.filter(
        (p) =>
          p.categorySlug.toLowerCase() === catTerm ||
          p.categoryId.toLowerCase() === catTerm,
      );
    }

    if (params.search?.trim()) {
      const query = params.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.shortDescription.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.categoryName.toLowerCase().includes(query) ||
          p.sku.toLowerCase().includes(query),
      );
    }

    if (typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice)) {
      list = list.filter((p) => p.price >= params.minPrice!);
    }

    if (typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice)) {
      list = list.filter((p) => p.price <= params.maxPrice!);
    }

    if (params.inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    if (params.featured) {
      list = list.filter((p) => p.featured);
    }

    switch (params.sort) {
      case 'newest':
        list = [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        break;
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        list = [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        break;
    }

    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.max(1, params.pageSize ?? APP_CONFIG.defaultPageSize);
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return {
      items: list.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
    };
  },

  async getProductById(idOrSlug: string, signal?: AbortSignal): Promise<Product> {
    if (!APP_CONFIG.useMockApi) {
      const trimmed = idOrSlug.trim();
      const endpoint = /^\d+$/.test(trimmed)
        ? `/products/${trimmed}`
        : `/products/slug/${encodeURIComponent(trimmed)}`;
      const { data } = await apiClient.get<Product>(endpoint, { signal });
      return data;
    }

    await simulateMockLatency(140);
    const db = getMockDb();
    const found = db.products.find(
      (p) => (p.id === idOrSlug || p.slug === idOrSlug) && p.status === 'ACTIVE',
    );
    if (!found) {
      throw new Error('Product not found');
    }
    return found;
  },

  async getCategories(signal?: AbortSignal): Promise<Category[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<Category[]>('/categories', { signal });
      return data;
    }

    await simulateMockLatency(100);
    const db = getMockDb();
    return db.categories.map((cat) => ({
      ...cat,
      productCount: db.products.filter(
        (p) => p.status === 'ACTIVE' && p.categoryId === cat.id,
      ).length,
    }));
  },

  async getRelatedProducts(product: Product): Promise<Product[]> {
    if (!APP_CONFIG.useMockApi) {
      const res = await productService.getProducts({
        category: product.categorySlug,
        pageSize: 5,
      });
      return res.items.filter((item) => item.id !== product.id).slice(0, 4);
    }

    const db = getMockDb();
    const sameCategory = db.products.filter(
      (p) => p.status === 'ACTIVE' && p.categoryId === product.categoryId && p.id !== product.id,
    );
    const fallback = db.products.filter(
      (p) => p.status === 'ACTIVE' && p.categoryId !== product.categoryId && p.id !== product.id,
    );
    return [...sameCategory, ...fallback].slice(0, 4);
  },
};
