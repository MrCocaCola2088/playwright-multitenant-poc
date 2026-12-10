import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import path from 'path';

const authFileA = path.join(__dirname, '../playwright/.auth/tenant-a.json');
const authFileB = path.join(__dirname, '../playwright/.auth/tenant-b.json');

// Credentials for demo tenants (replace with real ones or env vars in production)
const TENANT_A = { email: 'alice@tenant-a.example', password: 'password-a', tenantId: 'tenant-a' };
const TENANT_B = { email: 'bob@tenant-b.example', password: 'password-b', tenantId: 'tenant-b' };

setup('authenticate as tenant A', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(TENANT_A.email, TENANT_A.password);
  await expect(page.getByTestId('tenant-indicator')).toContainText(TENANT_A.tenantId);
  await page.context().storageState({ path: authFileA });
});

setup('authenticate as tenant B', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(TENANT_B.email, TENANT_B.password);
  await expect(page.getByTestId('tenant-indicator')).toContainText(TENANT_B.tenantId);
  await page.context().storageState({ path: authFileB });
});
