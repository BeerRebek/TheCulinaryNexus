import { test, expect } from '@playwright/test';

test.describe('POS to KDS Pipeline', () => {

  test('Should seamlessly transit an order from Point of Sale to Kitchen Display', async ({ page, context }) => {
    // 1. Log in to POS
    await page.goto('http://localhost:5173/');
    
    // Auth bypass or login (assume mocked for local dev, just go to POS)
    await page.goto('http://localhost:5173/pos');
    
    // Ensure we are fully hydrated backing backend endpoints
    await page.waitForLoadState('networkidle');

    // Select Dine-In Table 1 (assuming UI structure)
    await page.getByText('Dine-in').click();
    
    // Since UI interacts mathematically, tap a menu item 
    // Example: Click on the first menu item available
    await page.locator('.menu-grid div:first-child').click();
    // (Actual selectors would be mapped to specific data-testids in real production. Assuming general click for demo bounds)

    // Tap Pay Total
    await page.getByRole('button', { name: /Pay/i }).click();

    // Verify confirmation modal or clear of cart
    await expect(page.getByText('Order Processed')).toBeVisible({ timeout: 10000 });
    
    // 2. Open KDS as Kitchen Staff
    const kdsPage = await context.newPage();
    await kdsPage.goto('http://localhost:5173/kds');
    await kdsPage.waitForLoadState('networkidle');

    // The order should be present mathematically mapped through SQLite
    // A ticket card with `status: new`
    const newKOT = kdsPage.locator('.bg-white', { hasText: 'New' }).first();
    await expect(newKOT).toBeVisible();
    
    // Mark as Preparing
    await newKOT.getByRole('button', { name: /Start/i }).click();
    await expect(newKOT).toContainText('Preparing');
    
    // Mark as Ready
    await newKOT.getByRole('button', { name: /Ready/i }).click();
    
    // Complete it
    await newKOT.getByRole('button', { name: /Complete/i }).click();
  });
  
});
