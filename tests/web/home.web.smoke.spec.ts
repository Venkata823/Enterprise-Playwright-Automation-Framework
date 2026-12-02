// tests/web/home.smoke.spec.ts
// First UI smoke test: the ParaBank home page loads and shows the login panel.

import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test('should load and show the login panel', { tag: '@smoke' }, async ({ page }) => {
    // Relative path: Playwright adds baseURL in front. No "/" at the start.
    await page.goto('index.htm');

    // The tab title must contain "ParaBank".
    await expect(page).toHaveTitle(/ParaBank/);

    // The "Customer Login" heading and the "Log In" button must be visible.
    await expect(page.getByRole('heading', { name: 'Customer Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
  });
});
