import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/product/productService';
import type { Product, ProductQueryParams } from '@/types';

export const productKeys = {
  all: ['products'] as const,
  list: (params: ProductQueryParams) => ['products', 'list', params] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
  categories: ['categories'] as const,
  related: (id: string) => ['products', 'related', id] as const,
};

export function useProductsQuery(params: ProductQueryParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => productService.getProducts(params, signal),
  });
}

export function useProductDetailQuery(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: productKeys.detail(idOrSlug ?? ''),
    queryFn: ({ signal }) => productService.getProductById(idOrSlug!, signal),
    enabled: Boolean(idOrSlug),
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: productKeys.categories,
    queryFn: ({ signal }) => productService.getCategories(signal),
  });
}

export function useRelatedProductsQuery(product: Product | undefined) {
  return useQuery({
    queryKey: productKeys.related(product?.id ?? ''),
    queryFn: () => productService.getRelatedProducts(product!),
    enabled: Boolean(product),
  });
}
