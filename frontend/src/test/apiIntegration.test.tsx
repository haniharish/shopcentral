import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { getErrorMessage, normalizeApiError } from '@/services/api/error';
import { formatCurrency } from '@/utils';
import { orderService } from '@/services/order/orderService';
import { OrderDetailPage } from '@/pages/orders/OrderDetailPage';
import { useAuthStore } from '@/store';
import { RouteTestWrapper } from './testUtils';
import type { Order } from '@/types';

const sampleOrder: Order = {
  id: '9001',
  orderNumber: 'SC-2026-9001',
  userId: 'cust-1',
  customerEmail: 'clara@shopcentral.example',
  customerName: 'Clara Meyer',
  status: 'PENDING',
  paymentStatus: 'UNPAID',
  items: [
    {
      id: 'line-1',
      productId: '10',
      productName: 'Merino Knit Overshirt',
      productSlug: 'merino-knit-overshirt',
      productImage: '/images/prod-overshirt.jpg',
      unitPriceSnapshot: 165,
      quantity: 1,
      lineTotal: 165,
    },
  ],
  subtotal: 165,
  shippingFee: 0,
  discountAmount: 0,
  total: 165,
  deliveryMethod: 'STANDARD',
  paymentMethod: 'CASH_ON_DELIVERY',
  shippingAddress: {
    fullName: 'Clara Meyer',
    email: 'clara@shopcentral.example',
    phone: '+1 555-0101',
    addressLine1: '101 Mercer Street',
    city: 'New York',
    state: 'NY',
    postalCode: '10012',
    country: 'United States',
  },
  createdAt: '2026-12-14T10:00:00Z',
  updatedAt: '2026-12-14T10:00:00Z',
};

describe('Backend Error Normalization & Live API UI Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes backend fieldErrors and network errors cleanly', () => {
    const axiosValidationErr = new AxiosError(
      'Request failed',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: {
          code: 'VALIDATION_FAILED',
          message: 'Validation failed',
          fieldErrors: {
            email: 'Email must be valid',
          },
        },
      },
    );

    const parsed = normalizeApiError(axiosValidationErr);
    expect(parsed.status).toBe(400);
    expect(parsed.code).toBe('VALIDATION_FAILED');
    expect(parsed.message).toBe('Email must be valid');
    expect(parsed.details?.email).toEqual(['Email must be valid']);
    expect(getErrorMessage(parsed)).toBe('Email must be valid');

    const networkErr = new AxiosError('Network Error', 'ERR_NETWORK');
    expect(normalizeApiError(networkErr)).toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('renders paymentStatus and supports cancelling an eligible order via confirmation modal', async () => {
    const user = userEvent.setup();
    useAuthStore.setState({
      user: {
        id: 'cust-1',
        fullName: 'Clara Meyer',
        email: 'clara@shopcentral.example',
        role: 'CUSTOMER',
        createdAt: '2026-12-14T10:00:00Z',
      },
      isAuthenticated: true,
      isLoading: false,
      isInitialized: true,
    });

    const getSpy = vi.spyOn(orderService, 'getOrderById').mockResolvedValue(sampleOrder);
    const cancelSpy = vi
      .spyOn(orderService, 'cancelOrder')
      .mockResolvedValue({ ...sampleOrder, status: 'CANCELLED' });

    render(
      <RouteTestWrapper
        path="/orders/:id"
        element={<OrderDetailPage />}
        initialEntry="/orders/9001"
      />,
    );

    expect(
      await screen.findByRole('heading', { name: /Order SC-2026-9001/ }),
    ).toBeInTheDocument();
    expect(screen.getByText(/CASH ON DELIVERY · UNPAID/)).toBeInTheDocument();

    const cancelButton = screen.getByRole('button', { name: 'Cancel Order' });
    await user.click(cancelButton);

    expect(screen.getByText('Cancel this order?')).toBeInTheDocument();

    const confirmButtons = screen.getAllByRole('button', { name: 'Cancel Order' });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledWith('9001', 'cust-1');
    });
    expect(getSpy).toHaveBeenCalledWith('9001', 'cust-1', expect.any(AbortSignal));
  });

  it('formats all currency amounts as Indian Rupees (INR) using en-IN grouping', () => {
    expect(formatCurrency(1299)).toBe('₹1,299.00');
    expect(formatCurrency(12999)).toBe('₹12,999.00');
    expect(formatCurrency(125000)).toBe('₹1,25,000.00');
  });
});
