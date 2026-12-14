import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout';
import { HomePage } from '@/pages/home/HomePage';
import { ShopPage } from '@/pages/shop/ShopPage';
import { SearchPage } from '@/pages/shop/SearchPage';
import { ProductDetailPage } from '@/pages/product/ProductDetailPage';
import { resetAllStores } from './testHelpers';
import { RouteTestWrapper, TestWrapper } from './testUtils';

describe('Storefront, Navigation, Catalog & Product Details', () => {
  beforeEach(() => {
    resetAllStores();
  });

  it('renders homepage hero, categories, curated sections, and validates newsletter', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>,
    );

    expect(
      screen.getByRole('heading', {
        name: /Thoughtful objects for wardrobe, space, and ritual/i,
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText('Fashion').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Electronics').length).toBeGreaterThan(0);
    });

    const emailInput = screen.getByLabelText(/Newsletter email address/i);
    await user.type(emailInput, 'invalid-email');
    await user.click(screen.getByRole('button', { name: /^Subscribe$/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address/i);

    await user.clear(emailInput);
    await user.type(emailInput, 'reader@shopcentral.example');
    await user.click(screen.getByRole('button', { name: /^Subscribe$/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/demo preview mode/i);
  });

  it('renders navigation links in header and opens mobile menu', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper initialEntries={['/']}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
          </Route>
        </Routes>
      </TestWrapper>,
    );

    expect(screen.getAllByRole('link', { name: /ShopCentral Home/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /^Shop$/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(screen.getByRole('dialog', { name: /Menu/i })).toBeInTheDocument();
  });

  it('lists products, filters by category and price, and sorts catalog', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper initialEntries={['/shop']}>
        <ShopPage />
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText('Atelier Double-Faced Wool Overcoat')).toBeInTheDocument();
    });

    // Category filter: Beauty
    await user.click(screen.getByRole('radio', { name: /Beauty/i }));
    await waitFor(() => {
      expect(screen.getByText('Vetiver & Neroli Facial Serum')).toBeInTheDocument();
      expect(screen.queryByText('Atelier Double-Faced Wool Overcoat')).not.toBeInTheDocument();
    });

    // Clear filters
    await user.click(screen.getByRole('button', { name: /Clear all/i }));
    await waitFor(() => {
      expect(screen.getByText('Atelier Double-Faced Wool Overcoat')).toBeInTheDocument();
    });

    // Sort by price ascending ($42 Hand Balm should appear before $390 Watch)
    const sortSelect = screen.getByLabelText(/Sort products/i);
    await user.selectOptions(sortSelect, 'price-asc');
    await waitFor(() => {
      const productArticles = screen.getAllByRole('article');
      expect(productArticles[0]).toHaveTextContent('Cedarwood Restorative Hand Balm');
    });

    // Price filter producing empty state
    await user.type(screen.getByLabelText(/Minimum price/i), '9999');
    await waitFor(() => {
      expect(screen.getByText(/No matching pieces found/i)).toBeInTheDocument();
    });
  });

  it('searches products and displays no-results state when unmatched', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper initialEntries={['/search']}>
        <SearchPage />
      </TestWrapper>,
    );

    const searchInput = screen.getByLabelText(/Search products/i);
    await user.type(searchInput, 'Stoneware');

    await waitFor(() => {
      expect(screen.getAllByText('Kyoto Matte Stoneware Carafe').length).toBeGreaterThan(0);
    });

    await user.clear(searchInput);
    await user.type(searchInput, 'zzznomatch999');

    await waitFor(() => {
      expect(screen.getByText(/No products matched your search/i)).toBeInTheDocument();
    });
  });

  it('renders product details, enforces stock bounds, and handles missing product error state', async () => {
    const user = userEvent.setup();
    render(
      <RouteTestWrapper
        path="/product/:id"
        element={<ProductDetailPage />}
        initialEntry="/product/atelier-double-faced-wool-overcoat"
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Atelier Double-Faced Wool Overcoat' }),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/14 units available/i)).toBeInTheDocument();
    const increaseBtn = screen.getByRole('button', { name: /Increase quantity/i });
    await user.click(increaseBtn);
    await user.click(screen.getByRole('button', { name: /Add to Bag/i }));

    // Out-of-stock product disables add-to-bag
    render(
      <RouteTestWrapper
        path="/product/:id"
        element={<ProductDetailPage />}
        initialEntry="/product/machined-solid-brass-pen-journal"
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Currently Out of Stock/i })).toBeDisabled();
    });

    // Non-existent product shows error/empty state
    render(
      <RouteTestWrapper
        path="/product/:id"
        element={<ProductDetailPage />}
        initialEntry="/product/does-not-exist"
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/Product not found/i)).toBeInTheDocument();
    });
  });
});
