export const ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  SHOP_CATEGORY: '/shop/:category',
  CATEGORIES: '/categories',
  COLLECTIONS: '/collections',
  ABOUT: '/about',
  PRODUCT_DETAIL: '/product/:id',
  SEARCH: '/search',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_SUCCESS: '/order-success',
  ORDER_FAILURE: '/order-failure',
  ORDERS: '/orders',
  ORDER_DETAIL: '/orders/:id',
  ACCOUNT: '/account',
  ACCOUNT_PROFILE: '/account/profile',
  ACCOUNT_ADDRESSES: '/account/addresses',
  WISHLIST: '/wishlist',
  PRIVACY: '/legal/privacy',
  TERMS: '/legal/terms',
  SHIPPING_POLICY: '/legal/shipping',
  UNAUTHORIZED: '/unauthorized',
  ADMIN: '/admin',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_PRODUCTS_NEW: '/admin/products/new',
  ADMIN_PRODUCTS_EDIT: '/admin/products/:id/edit',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER_DETAIL: '/admin/orders/:id',
  ADMIN_INVENTORY: '/admin/inventory',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_SETTINGS: '/admin/settings',
} as const;

export function buildCategoryPath(slug: string): string {
  return `/shop/${encodeURIComponent(slug)}`;
}

export function buildProductPath(idOrSlug: string): string {
  return `/product/${encodeURIComponent(idOrSlug)}`;
}

export function buildOrderDetailPath(id: string): string {
  return `/orders/${encodeURIComponent(id)}`;
}

export function buildAdminOrderDetailPath(id: string): string {
  return `/admin/orders/${encodeURIComponent(id)}`;
}

export function buildAdminProductEditPath(id: string): string {
  return `/admin/products/${encodeURIComponent(id)}/edit`;
}
