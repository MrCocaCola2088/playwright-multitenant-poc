import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * @site Navigation Context
 * -----------------------------------------------
 * Application: Multi-tenant SaaS (HumanEvolution-style)
 * Entry:       /login
 * Happy path:  /login → /dashboard → /customers → /customers/:id
 * Tenant-scoped routes: /customers, /customers/:customerId, /api/v1/customers/:id
 *
 * Key HTML elements & preferred selectors (prefer data-testid / role):
 *   - [data-testid="email-input"]              Login email
 *   - [data-testid="password-input"]           Login password
 *   - [data-testid="submit-login"]             Login button
 *   - [data-testid="tenant-indicator"]         Shows current tenant ID after login
 *   - [data-testid="tenant-switcher"]          Optional tenant switcher (admin only)
 *   - nav[aria-label="Main"]                   Main navigation
 *   - [data-testid="customer-table"]           Tenant-scoped customer list
 *   - [data-testid="customer-row-{id}"]       Row for specific customer
 *   - [data-testid="customer-detail"]          Detail view
 *   - [data-testid="dashboard-marker"]         Stable post-login marker
 *
 * Known dynamic / flaky regions:
 *   - Toast notifications (role="status")
 *   - Loading skeletons on tables
 *   - Modal dialogs on first visit
 *
 * Agent / MCP notes:
 *   Prefer getByTestId() and getByRole().
 *   Storage state is pre-authenticated per tenant project.
 *   Cross-tenant attempts must return 403 / not found / access denied.
 *   Customer IDs are tenant-scoped; never assume global uniqueness without checks.
 * -----------------------------------------------
 */

test.describe('Multi-tenant isolation', () => {
  test.describe('Tenant A cannot access Tenant B data', () => {
    test.use({ storageState: 'playwright/.auth/tenant-a.json' });

    test('UI: direct navigation to other tenant customer returns denial', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await page.goto('/dashboard');
      await dashboard.waitForLoaded();

      // Attempt to open a known customer ID that belongs to Tenant B
      const foreignCustomerId = 'cust-tenant-b-001';
      await page.goto(`/customers/${foreignCustomerId}`);

      // Expect access denied UI or redirect to error / empty state
      await expect(page.getByTestId('access-denied')).toBeVisible();
      // Or alternatively: await expect(page).toHaveURL(/access-denied|403|forbidden/);
    });

    test('API: request for other tenant resource returns 403', async ({ request }) => {
      const foreignCustomerId = 'cust-tenant-b-001';
      const response = await request.get(`/api/v1/customers/${foreignCustomerId}`);

      expect(response.status()).toBe(403);
      const body = await response.json();
      expect(body.error).toMatch(/forbidden|access denied|not authorized/i);
    });
  });

  test.describe('Tenant B cannot access Tenant A data', () => {
    test.use({ storageState: 'playwright/.auth/tenant-b.json' });

    test('UI + API denial for foreign tenant resource', async ({ page, request }) => {
      await page.goto('/dashboard');
      await expect(page.getByTestId('tenant-indicator')).toContainText('tenant-b');

      const foreignId = 'cust-tenant-a-042';
      const uiResp = await page.goto(`/customers/${foreignId}`);
      // Page may still load but show denial; API is clearer
      await expect(page.getByTestId('access-denied')).toBeVisible();

      const apiResp = await request.get(`/api/v1/customers/${foreignId}`);
      expect(apiResp.status()).toBe(403);
    });
  });

  test('same-tenant happy path still works', async ({ page }) => {
    // This runs under whichever project; for demo we assume tenant-a project
    await page.goto('/dashboard');
    const dashboard = new DashboardPage(page);
    await dashboard.waitForLoaded();
    await dashboard.navigateToCustomers();
    await expect(page.getByTestId('customer-table')).toBeVisible();

    // Own customer should be accessible
    await page.goto('/customers/cust-own-001');
    await expect(page.getByTestId('customer-detail')).toBeVisible();
  });
});
