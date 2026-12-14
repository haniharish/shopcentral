export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'ShopCentral',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  freeShippingThreshold: 120,
  standardShippingFee: 12,
  expressShippingFee: 24,
  defaultPageSize: 12,
  lowStockThreshold: 8,
} as const;

export const STORAGE_KEYS = {
  CART: 'shopcentral_cart_v1',
  WISHLIST: 'shopcentral_wishlist_v1',
  RECENTLY_VIEWED: 'shopcentral_recent_v1',
  ANNOUNCEMENT_DISMISSED: 'shopcentral_announcement_dismissed_v1',
  AUTH_TOKEN: 'shopcentral_auth_token',
  MOCK_SESSION_USER: 'shopcentral_mock_user_v1',
  MOCK_DB_STATE: 'shopcentral_mock_db_v1',
} as const;
