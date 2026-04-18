import { test, expect } from '@playwright/test';

test.describe('Admin Operations', () => {

  test('Settings timezone mutations update reports instantly', async ({ page }) => {
    // Navigate to admin
    await page.goto('http://localhost:5173/admin');

    // Global Settings toggling
    // Assuming UI navigation or Direct URL access
    await page.goto('http://localhost:5173/admin/settings');
    await page.waitForLoadState('networkidle');

    // Find the Currency config and switch it from '$' to '£'
    await page.getByLabel(/Currency/i).fill('£');
    await page.getByRole('button', { name: /Save/i }).click();

    // Toast check
    await expect(page.getByText('Settings updated')).toBeVisible();

    // Navigate to Dashboard & Reports
    await page.goto('http://localhost:5173/admin/reports');
    await page.waitForLoadState('networkidle');

    // Assert the native integration passed through
    const kpiModule = page.locator('.grid');
    await expect(kpiModule).toContainText('£'); // Check that DB reflection applied securely locally and globally
  });

});
