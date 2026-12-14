import { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { MainLayout, AdminLayout } from '@/components/layout';
import { ProtectedRoute, RouteFallback, ScrollToTop } from '@/components/common';
import { PlaceholderPage } from '@/pages/common/PlaceholderPage';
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
          {
            path: ROUTES.ORDERS,
            element: <PlaceholderPage title="My Orders" subtitle="Track past and active orders." />,
          },
          {
            path: ROUTES.ORDER_DETAIL,
            element: (
              <PlaceholderPage title="Order Details" subtitle="Line items and shipping snapshot." />
            ),
          },
          {
            path: ROUTES.ACCOUNT,
            element: (
              <PlaceholderPage title="My Account" subtitle="Account overview and shortcuts." />
            ),
          },
          {
            path: ROUTES.ACCOUNT_PROFILE,
            element: <PlaceholderPage title="Profile Settings" subtitle="Manage your details." />,
          },
          {
            path: ROUTES.ACCOUNT_ADDRESSES,
            element: <PlaceholderPage title="Address Book" subtitle="Manage shipping addresses." />,
          },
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
          {
            path: ROUTES.ADMIN,
            element: (
              <PlaceholderPage title="Admin Dashboard" subtitle="Store metrics and recent activity." />
            ),
          },
          {
            path: ROUTES.ADMIN_PRODUCTS,
            element: <PlaceholderPage title="Product Catalog" subtitle="Manage store products." />,
          },
          {
            path: ROUTES.ADMIN_PRODUCTS_NEW,
            element: <PlaceholderPage title="New Product" subtitle="Create a product listing." />,
          },
          {
            path: ROUTES.ADMIN_PRODUCTS_EDIT,
            element: <PlaceholderPage title="Edit Product" subtitle="Update product details." />,
          },
          {
            path: ROUTES.ADMIN_CATEGORIES,
            element: <PlaceholderPage title="Categories" subtitle="Organize product departments." />,
          },
          {
            path: ROUTES.ADMIN_ORDERS,
            element: <PlaceholderPage title="Orders" subtitle="Review and update order status." />,
          },
          {
            path: ROUTES.ADMIN_ORDER_DETAIL,
            element: <PlaceholderPage title="Order Detail" subtitle="Inspect customer order." />,
          },
          {
            path: ROUTES.ADMIN_INVENTORY,
            element: <PlaceholderPage title="Inventory" subtitle="Monitor and adjust stock." />,
          },
          {
            path: ROUTES.ADMIN_CUSTOMERS,
            element: <PlaceholderPage title="Customers" subtitle="Customer directory." />,
          },
          {
            path: ROUTES.ADMIN_SETTINGS,
            element: <PlaceholderPage title="Admin Settings" subtitle="Storefront preferences." />,
          },
        ],
      },
    ],
  },
]);
