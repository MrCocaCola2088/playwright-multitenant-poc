import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly mainNav: Locator;
  readonly tenantSwitcher: Locator;
  readonly customerTable: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainNav = page.getByRole('navigation', { name: 'Main' });
    this.tenantSwitcher = page.getByTestId('tenant-switcher');
    this.customerTable = page.getByTestId('customer-table');
  }

  async waitForLoaded() {
    await expect(this.mainNav).toBeVisible();
    await expect(this.page.getByTestId('dashboard-marker')).toBeVisible();
  }

  async navigateToCustomers() {
    await this.page.getByRole('link', { name: /customers/i }).click();
    await expect(this.customerTable).toBeVisible();
  }

  async openCustomerById(id: string) {
    await this.page.getByTestId(`customer-row-${id}`).click();
    await expect(this.page.getByTestId('customer-detail')).toBeVisible();
  }
}
