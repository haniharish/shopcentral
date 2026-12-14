import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { INITIAL_MOCK_PRODUCTS } from '@/services/mock/catalogData';
import { STORAGE_KEYS } from '@/constants';
import { useCartStore, useWishlistStore } from '@/store';
import { CartPage } from '@/pages/cart/CartPage';
import { WishlistPage } from '@/pages/wishlist/WishlistPage';
import { resetAllStores } from './testHelpers';
import { TestWrapper } from './testUtils';

describe('Wishlist & Shopping Cart Flows', () => {
  const sampleProduct = INITIAL_MOCK_PRODUCTS[0];
  const lowStockProduct = INITIAL_MOCK_PRODUCTS[3];

  beforeEach(() => {
    resetAllStores();
  });

  it('adds, prevents duplicates, removes, and moves wishlist items to cart', async () => {
    const user = userEvent.setup();
    const addedFirst = useWishlistStore.getState().addItem(sampleProduct);
    const addedDuplicate = useWishlistStore.getState().addItem(sampleProduct);

    expect(addedFirst).toBe(true);
    expect(addedDuplicate).toBe(false);
    expect(useWishlistStore.getState().items).toHaveLength(1);

    render(
      <TestWrapper initialEntries={['/wishlist']}>
        <WishlistPage />
      </TestWrapper>,
    );

    expect(screen.getByText(sampleProduct.name)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Move to Bag/i }));

    expect(useWishlistStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().getItemCount()).toBe(1);
    expect(screen.getByText(/Your wishlist is empty/i)).toBeInTheDocument();
  });

  it('updates cart quantities, respects stock limits, removes items, and persists to storage', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(lowStockProduct, 5);

    render(
      <TestWrapper initialEntries={['/cart']}>
        <CartPage />
      </TestWrapper>,
    );

    expect(screen.getByText(lowStockProduct.name)).toBeInTheDocument();

    const incBtn = screen.getByRole('button', {
      name: new RegExp(`Increase quantity of ${lowStockProduct.name}`, 'i'),
    });
    await user.click(incBtn);
    expect(useCartStore.getState().getItemCount()).toBe(6);
    expect(incBtn).toBeDisabled();

    const persisted = window.localStorage.getItem(STORAGE_KEYS.CART);
    expect(persisted).toContain(lowStockProduct.id);

    const decBtn = screen.getByRole('button', {
      name: new RegExp(`Decrease quantity of ${lowStockProduct.name}`, 'i'),
    });
    await user.click(decBtn);
    expect(useCartStore.getState().getItemCount()).toBe(5);

    const removeBtn = screen.getByRole('button', {
      name: new RegExp(`Remove ${lowStockProduct.name} from bag`, 'i'),
    });
    await user.click(removeBtn);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(screen.getByText(/Your shopping bag is currently empty/i)).toBeInTheDocument();
  });
});
