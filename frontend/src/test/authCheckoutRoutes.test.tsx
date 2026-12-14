import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { INITIAL_MOCK_PRODUCTS } from '@/services/mock/catalogData';
import { ProtectedRoute } from '@/components/common';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { CheckoutPage } from '@/pages/checkout/CheckoutPage';
import { OrderSuccessPage } from '@/pages/orders/OrderSuccessPage';
import { AccountOverviewPage } from '@/pages/account/AccountOverviewPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { UnauthorizedPage } from '@/pages/not-found/UnauthorizedPage';
import { useAuthStore, useCartStore } from '@/store';
import { resetAllStores } from './testHelpers';
import { TestWrapper } from './testUtils';

describe('Authentication, Checkout, Protected Routes & Admin Access', () => {
  beforeEach(() => {
    resetAllStores();
  });

  it('validates login fields and displays server error on invalid credentials', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper initialEntries={['/login']}>
        <LoginPage />
      </TestWrapper>,
    );

    await user.click(screen.getByRole('button', { name: /^Sign In$/i }));
    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('you@example.com'), 'wrong@example.com');
    await user.type(screen.getByPlaceholderText('Enter your password'), 'WrongPass123');
    await user.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid email or password/i)).toBeInTheDocument();
    });
  });

  it('validates registration form password match and terms acceptance', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper initialEntries={['/register']}>
        <RegisterPage />
      </TestWrapper>,
    );

    await user.type(screen.getByPlaceholderText('Clara Vance'), 'Test Buyer');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'buyer@shopcentral.example');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'StrongPass1');
    await user.type(screen.getByPlaceholderText('Re-enter password'), 'DifferentPass1');
    await user.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/You must accept the Terms of Service and Privacy Policy/i),
    ).toBeInTheDocument();
  });

  it('validates checkout form and completes an order to confirmation screen', async () => {
    const user = userEvent.setup();
    useAuthStore.getState().setUser({
      id: 'usr-customer-1',
      fullName: 'Clara Vance',
      email: 'clara@shopcentral.example',
      phone: '+1 555 014 2890',
      role: 'CUSTOMER',
      createdAt: '2026-09-12T10:00:00Z',
    });
    useCartStore.getState().addItem(INITIAL_MOCK_PRODUCTS[0], 1);

    render(
      <TestWrapper initialEntries={['/checkout']}>
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
        </Routes>
      </TestWrapper>,
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue(/420 Mercer Street/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByText(/Order Confirmed/i)).toBeInTheDocument();
      expect(screen.getAllByText(/SC-2026-/i).length).toBeGreaterThan(0);
    });
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('redirects unauthenticated visitors from protected routes and enforces admin role', async () => {
    render(
      <TestWrapper initialEntries={['/account']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/account" element={<AccountOverviewPage />} />
          </Route>
        </Routes>
      </TestWrapper>,
    );

    expect(screen.getByRole('heading', { name: /Sign in to ShopCentral/i })).toBeInTheDocument();

    useAuthStore.getState().setUser({
      id: 'usr-customer-1',
      fullName: 'Clara Vance',
      email: 'clara@shopcentral.example',
      role: 'CUSTOMER',
      createdAt: '2026-09-12T10:00:00Z',
    });

    render(
      <TestWrapper initialEntries={['/admin']}>
        <Routes>
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Routes>
      </TestWrapper>,
    );

    expect(screen.getByRole('heading', { name: /Authorization Required/i })).toBeInTheDocument();

    useAuthStore.getState().setUser({
      id: 'usr-admin-1',
      fullName: 'Julian Mercer',
      email: 'admin@shopcentral.example',
      role: 'ADMIN',
      createdAt: '2026-08-01T09:00:00Z',
    });

    render(
      <TestWrapper initialEntries={['/admin']}>
        <Routes>
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Routes>
      </TestWrapper>,
    );

    expect(await screen.findByRole('heading', { name: /Merchant Dashboard/i })).toBeInTheDocument();
  });
});
