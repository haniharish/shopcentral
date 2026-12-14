export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  productCount: number;
  featured?: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  stock: number;
  sku: string;
  images: string[];
  createdAt: string;
  status: ProductStatus;
  featured?: boolean;
  trending?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  materialOrOrigin?: string;
  specifications: ProductSpecification[];
  rating?: number;
  reviewCount?: number;
}

export type ProductSortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc';

export interface ProductQueryParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
  inStockOnly?: boolean;
  featured?: boolean;
}

export interface ProductFormPayload {
  name: string;
  description: string;
  shortDescription?: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sku?: string;
  images: string[];
  status: ProductStatus;
  featured?: boolean;
}
