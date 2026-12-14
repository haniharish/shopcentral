import { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { MainLayout, AdminLayout } from '@/components/layout';
import { ProtectedRoute, RouteFallback, ScrollToTop } from '@/components/common';
import { NotFoundPage } from '@/pages/not-found/NotFoundPage';
import { UnauthorizedPage } from '@/pages/not-found/UnauthorizedPage';
import { LegalPage } from '@/pages/legal/LegalPage';
import { AboutPage } from '@/pages/legal/AboutPage';

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

const HomePage = lazy(() =>
  import('@/pages/home/HomePage').then((m) => ({ default: m.HomePage })),
);
const ShopPage = lazy(() =>
  import('@/pages/shop/ShopPage').then((m) => ({ default: m.ShopPage })),
);
const CategoriesPage = lazy(() =>
  import('@/pages/categories/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const CollectionsPage = lazy(() =>
  import('@/pages/categories/CollectionsPage').then((m) => ({ default: m.CollectionsPage })),
);
const ProductDetailPage = lazy(() =>
  import('@/pages/product/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const SearchPage = lazy(() =>
  import('@/pages/shop/SearchPage').then((m) => ({ default: m.SearchPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const CartPage = lazy(() =>
  import('@/pages/cart/CartPage').then((m) => ({ default: m.CartPage })),
);
const WishlistPage = lazy(() =>
  import('@/pages/wishlist/WishlistPage').then((m) => ({ default: m.WishlistPage })),
);
const CheckoutPage = lazy(() =>
  import('@/pages/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const OrderSuccessPage = lazy(() =>
  import('@/pages/orders/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage })),
);
const OrderFailurePage = lazy(() =>
  import('@/pages/orders/OrderFailurePage').then((m) => ({ default: m.OrderFailurePage })),
);
const OrderHistoryPage = lazy(() =>
  import('@/pages/orders/OrderHistoryPage').then((m) => ({ default: m.OrderHistoryPage })),
);
const OrderDetailPage = lazy(() =>
  import('@/pages/orders/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage })),
);
const AccountOverviewPage = lazy(() =>
  import('@/pages/account/AccountOverviewPage').then((m) => ({ default: m.AccountOverviewPage })),
);
const AccountProfilePage = lazy(() =>
  import('@/pages/account/AccountProfilePage').then((m) => ({ default: m.AccountProfilePage })),
);
const AccountAddressesPage = lazy(() =>
  import('@/pages/account/AccountAddressesPage').then((m) => ({ default: m.AccountAddressesPage })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminProductsPage = lazy(() =>
  import('@/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
);
const AdminProductFormPage = lazy(() =>
  import('@/pages/admin/AdminProductFormPage').then((m) => ({ default: m.AdminProductFormPage })),
);
const AdminCategoriesPage = lazy(() =>
  import('@/pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })),
);
const AdminOrdersPage = lazy(() =>
  import('@/pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })),
);
const AdminOrderDetailPage = lazy(() =>
  import('@/pages/admin/AdminOrderDetailPage').then((m) => ({ default: m.AdminOrderDetailPage })),
);
const AdminInventoryPage = lazy(() =>
  import('@/pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage })),
);
const AdminCustomersPage = lazy(() =>
  import('@/pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage })),
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
);

export const router = createBrowserRouter([
  {
    element: (
      <>
        <ScrollToTop />
        <MainLayout />
      </>
    ),
    children: [
      { path: ROUTES.HOME, element: withSuspense(<HomePage />) },
      { path: ROUTES.SHOP, element: withSuspense(<ShopPage />) },
      { path: ROUTES.SHOP_CATEGORY, element: withSuspense(<ShopPage />) },
      { path: ROUTES.CATEGORIES, element: withSuspense(<CategoriesPage />) },
      { path: ROUTES.COLLECTIONS, element: withSuspense(<CollectionsPage />) },
      { path: ROUTES.ABOUT, element: <AboutPage /> },
      { path: ROUTES.PRODUCT_DETAIL, element: withSuspense(<ProductDetailPage />) },
      { path: ROUTES.SEARCH, element: withSuspense(<SearchPage />) },
      { path: ROUTES.LOGIN, element: withSuspense(<LoginPage />) },
      { path: ROUTES.REGISTER, element: withSuspense(<RegisterPage />) },
      { path: ROUTES.FORGOT_PASSWORD, element: withSuspense(<ForgotPasswordPage />) },
      { path: ROUTES.RESET_PASSWORD, element: withSuspense(<ResetPasswordPage />) },
      { path: ROUTES.CART, element: withSuspense(<CartPage />) },
      { path: ROUTES.WISHLIST, element: withSuspense(<WishlistPage />) },
      {
        element: <ProtectedRoute />,
        children: [
          { path: ROUTES.CHECKOUT, element: withSuspense(<CheckoutPage />) },
          { path: ROUTES.ORDER_SUCCESS, element: withSuspense(<OrderSuccessPage />) },
          { path: ROUTES.ORDER_FAILURE, element: withSuspense(<OrderFailurePage />) },
          { path: ROUTES.ORDERS, element: withSuspense(<OrderHistoryPage />) },
          { path: ROUTES.ORDER_DETAIL, element: withSuspense(<OrderDetailPage />) },
          { path: ROUTES.ACCOUNT, element: withSuspense(<AccountOverviewPage />) },
          { path: ROUTES.ACCOUNT_PROFILE, element: withSuspense(<AccountProfilePage />) },
          { path: ROUTES.ACCOUNT_ADDRESSES, element: withSuspense(<AccountAddressesPage />) },
        ],
      },
      { path: ROUTES.PRIVACY, element: <LegalPage type="privacy" /> },
      { path: ROUTES.TERMS, element: <LegalPage type="terms" /> },
      { path: ROUTES.SHIPPING_POLICY, element: <LegalPage type="shipping" /> },
      { path: ROUTES.UNAUTHORIZED, element: <UnauthorizedPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: ROUTES.ADMIN, element: withSuspense(<AdminDashboardPage />) },
          { path: ROUTES.ADMIN_PRODUCTS, element: withSuspense(<AdminProductsPage />) },
          { path: ROUTES.ADMIN_PRODUCTS_NEW, element: withSuspense(<AdminProductFormPage />) },
          { path: ROUTES.ADMIN_PRODUCTS_EDIT, element: withSuspense(<AdminProductFormPage />) },
          { path: ROUTES.ADMIN_CATEGORIES, element: withSuspense(<AdminCategoriesPage />) },
          { path: ROUTES.ADMIN_ORDERS, element: withSuspense(<AdminOrdersPage />) },
          { path: ROUTES.ADMIN_ORDER_DETAIL, element: withSuspense(<AdminOrderDetailPage />) },
          { path: ROUTES.ADMIN_INVENTORY, element: withSuspense(<AdminInventoryPage />) },
          { path: ROUTES.ADMIN_CUSTOMERS, element: withSuspense(<AdminCustomersPage />) },
          { path: ROUTES.ADMIN_SETTINGS, element: withSuspense(<AdminSettingsPage />) },
        ],
      },
    ],
  },
]);
