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

const LazyHomePlaceholder = lazy(() =>
  Promise.resolve({
    default: () => (
      <PlaceholderPage
        title="ShopCentral Storefront"
        subtitle="Foundation design system, layout, and routing initialized. Storefront hero, categories, and product discovery are next."
      />
    ),
  }),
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
      { path: ROUTES.HOME, element: withSuspense(<LazyHomePlaceholder />) },
      {
        path: ROUTES.SHOP,
        element: (
          <PlaceholderPage
            title="All Products"
            subtitle="Complete catalog discovery, filters, and sorting."
          />
        ),
      },
      {
        path: ROUTES.SHOP_CATEGORY,
        element: (
          <PlaceholderPage
            title="Department Catalog"
            subtitle="Curated department product listing."
            section="Shop"
          />
        ),
      },
      {
        path: ROUTES.CATEGORIES,
        element: (
          <PlaceholderPage
            title="Categories"
            subtitle="Browse all six curated ShopCentral departments."
          />
        ),
      },
      {
        path: ROUTES.COLLECTIONS,
        element: (
          <PlaceholderPage
            title="Seasonal Collections"
            subtitle="Editorial capsules and curated pairings."
          />
        ),
      },
      { path: ROUTES.ABOUT, element: <AboutPage /> },
      {
        path: ROUTES.PRODUCT_DETAIL,
        element: (
          <PlaceholderPage
            title="Product Details"
            subtitle="Detailed specifications, gallery, and stock status."
            section="Shop"
          />
        ),
      },
      {
        path: ROUTES.SEARCH,
        element: (
          <PlaceholderPage
            title="Search Catalog"
            subtitle="Instant debounced search across all departments."
          />
        ),
      },
      {
        path: ROUTES.LOGIN,
        element: <PlaceholderPage title="Sign In" subtitle="Customer and merchant authentication." />,
      },
      {
        path: ROUTES.REGISTER,
        element: <PlaceholderPage title="Create Account" subtitle="Join ShopCentral." />,
      },
      {
        path: ROUTES.FORGOT_PASSWORD,
        element: (
          <PlaceholderPage title="Forgot Password" subtitle="Request a password reset link." />
        ),
      },
      {
        path: ROUTES.RESET_PASSWORD,
        element: (
          <PlaceholderPage title="Reset Password" subtitle="Choose a new account password." />
        ),
      },
      {
        path: ROUTES.CART,
        element: (
          <PlaceholderPage title="Shopping Bag" subtitle="Review selected items and subtotal." />
        ),
      },
      {
        path: ROUTES.WISHLIST,
        element: (
          <PlaceholderPage title="Saved Wishlist" subtitle="Curated items saved for later." />
        ),
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: ROUTES.CHECKOUT,
            element: (
              <PlaceholderPage title="Checkout" subtitle="Shipping, delivery, and order confirmation." />
            ),
          },
          {
            path: ROUTES.ORDER_SUCCESS,
            element: (
              <PlaceholderPage title="Order Confirmed" subtitle="Order summary and reference." />
            ),
          },
          {
            path: ROUTES.ORDER_FAILURE,
            element: (
              <PlaceholderPage title="Order Incomplete" subtitle="Order submission could not complete." />
            ),
          },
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
