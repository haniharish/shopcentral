import { expect, test } from '@playwright/test';

const API_BASE_URL = process.env.E2E_API_URL ?? 'http://localhost:8080/api/v1';
const E2E_ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const E2E_ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;

const uniqueId = Date.now();
const customerEmail = `e2e.customer.${uniqueId}@shopcentral.example`;
const customerPassword = `E2ePass#${uniqueId}`;

test.describe.serial('ShopCentral Full-Stack E2E Workflows', () => {
  test('Workflow 1: Customer Registration creates persisted session', async ({ page }) => {
    await page.goto('/register');
    const main = page.locator('main');
    await main.getByLabel(/Full Name/i).fill('Clara Vance');
    await main.getByLabel(/Email Address/i).fill(customerEmail);
    await main.getByLabel(/Phone Number/i).fill('+1 555-0199');
    await main.getByLabel(/^Password/i).fill(customerPassword);
    await main.getByLabel(/Confirm Password/i).fill(customerPassword);
    await main.getByRole('checkbox').check();
    await main.getByRole('button', { name: /Create Account/i }).click();

    await expect(page).not.toHaveURL(/\/register$/);
    await page.goto('/account');
    await expect(main.getByText(customerEmail).first()).toBeVisible();
  });

  test('Workflow 2 & 3: Customer Login, Refresh Persistence, and Product Discovery', async ({ page }) => {
    await page.goto('/login');
    const main = page.locator('main');
    await main.getByLabel(/Email Address/i).fill(customerEmail);
    await main.getByLabel(/^Password/i).fill(customerPassword);
    await main.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).not.toHaveURL(/\/login$/);
    await page.reload();
    await page.goto('/account');
    await expect(main.getByText('Clara Vance').first()).toBeVisible();

    // Homepage featured & trending sections
    await page.goto('/');
    await expect(main.getByRole('heading', { name: /Trending Now/i })).toBeVisible();

    // Shop search + filter + product detail
    await page.goto('/shop');
    await main.getByPlaceholder(/Filter by product name or SKU/i).fill('Carafe');
    await expect(main.getByText('Kyoto Matte Stoneware Carafe').first()).toBeVisible({ timeout: 10000 });

    await main.getByRole('link', { name: /Kyoto Matte Stoneware Carafe/i }).first().click();
    await expect(page).toHaveURL(/\/product\//);
    await expect(main.getByRole('heading', { name: /Kyoto Matte Stoneware Carafe/i })).toBeVisible();
  });

  test('Workflow 4, 5 & 6: Persistent Cart, Checkout, and Order History', async ({ page }) => {
    await page.goto('/login');
    const main = page.locator('main');
    await main.getByLabel(/Email Address/i).fill(customerEmail);
    await main.getByLabel(/^Password/i).fill(customerPassword);
    await main.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).not.toHaveURL(/\/login$/);

    // Add item from detail page
    await page.goto('/shop');
    await main.getByRole('link', { name: /Kyoto Matte Stoneware Carafe/i }).first().click();
    await main.getByRole('button', { name: /Add to Bag/i }).click();

    // Verify cart persistence after reload & quantity adjustment
    await page.goto('/cart');
    await expect(main.getByText('Kyoto Matte Stoneware Carafe').first()).toBeVisible();
    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/cart/items') && res.status() === 200),
      main.getByRole('button', { name: /Increase quantity/i }).first().click(),
    ]);
    await page.reload();
    await expect(main.getByText('Kyoto Matte Stoneware Carafe').first()).toBeVisible();
    await expect(main.getByText('₹156.00').first()).toBeVisible();

    // Proceed to checkout and submit valid COD order
    await main.getByRole('link', { name: /Proceed to Checkout/i }).click();
    await expect(page).toHaveURL(/\/checkout/);

    await main.getByLabel(/Full Name/i).fill('Clara Vance');
    await main.getByLabel(/Email Address/i).fill(customerEmail);
    await main.getByLabel(/Phone Number/i).fill('+1 555-0199');
    await main.getByLabel(/Street Address/i).fill('101 Mercer Street');
    await main.getByLabel(/^City/i).fill('New York');
    await main.getByLabel(/State \/ Province/i).fill('NY');
    await main.getByLabel(/Postal Code/i).fill('10012');
    await main.getByLabel(/^Country/i).fill('United States');
    await main.getByLabel(/Cash on Delivery/i).check();

    await main.getByRole('button', { name: /Place Order/i }).click();
    await expect(main.getByText(/Order Confirmed/i)).toBeVisible({ timeout: 15000 });

    // Order history and detail snapshot
    await page.goto('/orders');
    await expect(main.getByText(/SC-2026-/i).first()).toBeVisible();
    await main.getByRole('link', { name: /View Details/i }).first().click();
    await expect(main.getByText('Kyoto Matte Stoneware Carafe').first()).toBeVisible();
    await expect(main.getByText(/CASH ON DELIVERY · UNPAID/i)).toBeVisible();
  });

  test('Workflow 7: Admin Dashboard, Product Creation, Inventory, and Order Lifecycle', async ({ page }) => {
    test.skip(
      !E2E_ADMIN_EMAIL || !E2E_ADMIN_PASSWORD,
      'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run the Admin E2E workflow.',
    );

    await page.goto('/login');
    const loginMain = page.locator('main');
    await loginMain.getByLabel(/Email Address/i).fill(E2E_ADMIN_EMAIL!);
    await loginMain.getByLabel(/^Password/i).fill(E2E_ADMIN_PASSWORD!);
    await loginMain.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).not.toHaveURL(/\/login$/);

    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: /Merchant Dashboard/i })).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByText(/Recorded in storefront/i)).toBeVisible();

    // Create product and confirm in storefront
    const e2eProductName = `E2E Stone Vessel ${uniqueId}`;
    const e2eSku = `SC-E2E-${String(uniqueId).slice(-5)}`;

    await page.goto('/admin/products/new');
    await page.getByLabel(/Product Name/i).fill(e2eProductName);
    await page.getByLabel(/Price \(INR\)/i).fill('98.00');
    await page.getByLabel(/Stock Quantity/i).fill('14');
    await page.getByLabel(/^SKU/i).fill(e2eSku);
    await page.getByLabel(/Primary Image Path or URL/i).fill('/images/prod-stoneware-carafe.jpg');
    await page.getByLabel(/Description \*/i).fill('End-to-end test verified vessel.');
    await page.getByRole('button', { name: /Create Product/i }).click();

    await expect(page).toHaveURL(/\/admin\/products$/);
    await expect(page.getByText(e2eProductName).first()).toBeVisible();

    await page.goto('/shop');
    await page.locator('main').getByPlaceholder(/Filter by product name or SKU/i).fill(e2eProductName);
    await expect(page.locator('main').getByText(e2eProductName).first()).toBeVisible({ timeout: 10000 });

    // Adjust inventory and verify persisted stock change + audit entry
    await page.goto('/admin/inventory');
    await expect(page.getByText(e2eProductName).first()).toBeVisible();
    await page
      .locator('tr', { hasText: e2eProductName })
      .getByRole('button', { name: /Update Stock/i })
      .click();
    await page.getByLabel(/New Stock Quantity/i).fill('25');
    await page.getByLabel(/Adjustment Reason/i).fill('E2E cycle count restock');
    await page.getByRole('button', { name: /Save Stock/i }).click();
    await expect(page.getByText('E2E cycle count restock')).toBeVisible({ timeout: 10000 });

    // View order and transition status PENDING -> CONFIRMED
    await page.goto('/admin/orders');
    await expect(page.getByText(/SC-2026-/i).first()).toBeVisible();
    await page.getByLabel(/Change status for SC-2026-/i).first().selectOption('CONFIRMED');
    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/admin/orders/') && res.status() === 200),
      page.getByRole('button', { name: 'Update Status', exact: true }).click(),
    ]);
    await page.reload();
    await expect(page.locator('tbody').getByText('CONFIRMED').first()).toBeVisible({
      timeout: 10000,
    });
  });

  test('Workflow 8: Security Isolation & Customer Access Denied Checks', async ({ page, request }) => {
    const secondCustomerEmail = `e2e.intruder.${uniqueId}@shopcentral.example`;
    await request.post(`${API_BASE_URL}/auth/register`, {
      data: {
        fullName: 'Second Customer',
        email: secondCustomerEmail,
        password: customerPassword,
      },
    });

    await page.goto('/login');
    const main = page.locator('main');
    await main.getByLabel(/Email Address/i).fill(secondCustomerEmail);
    await main.getByLabel(/^Password/i).fill(customerPassword);
    await main.getByRole('button', { name: /Sign In/i }).click();
    await expect(page).not.toHaveURL(/\/login$/);

    // UI admin route protection redirects customer away from /admin
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/(unauthorized|login)/);

    // Backend RBAC enforces 403 on admin API and 404/403 on another customer's order
    const authLogin = await request.post(`${API_BASE_URL}/auth/login`, {
      data: { email: secondCustomerEmail, password: customerPassword },
    });
    const { token } = await authLogin.json();

    const adminRes = await request.get(`${API_BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(adminRes.status()).toBe(403);

    const otherOrderRes = await request.get(`${API_BASE_URL}/orders/1`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect([403, 404]).toContain(otherOrderRes.status());
  });

  test('Responsive Viewport Check (320px to 1440px) has zero horizontal overflow', async ({ page }) => {
    const viewports = [
      { width: 320, height: 700 },
      { width: 375, height: 812 },
      { width: 425, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of ['/', '/shop', '/login', '/register']) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `Overflow at ${vp.width}px on ${route}`).toBeLessThanOrEqual(1);
      }
    }
  });
});
