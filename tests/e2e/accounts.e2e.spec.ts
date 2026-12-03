// tests/e2e/accounts.e2e.spec.ts
// First UI + API test: the accounts shown on screen must match the API.
//
// Flow:
//   1. API: log in and get the customer id
//   2. API: get that customer's accounts
//   3. UI:  log in and open Accounts Overview
//   4. Check: the account numbers on screen equal the ones from the API
//
// Note: locators are in the test for now. Phase 3 moves them into page
// objects, and Phase 4 moves the login into a fixture

import { test, expect } from '@playwright/test';
import { env } from '@config/env';

type Account = { id: number };
type Customer = { id: number };

test.describe('Accounts Overview', () => {
  test(
    'shows the same accounts as the API',
    {
      tag: '@smoke',
      // Custom annotations: requirement link + business risk. Both appear in the report.
      annotation: [
        { type: 'story', description: 'PB-103: Accounts Overview matches the API' },
        { type: 'risk', description: 'High: wrong accounts shown to the customer' },
      ],
    },
    async ({ page, request }) => {
      // UI + API flow on a public demo site: give it 3x the normal timeout.
      test.slow();

      //---------- 1. API: find the customer id from the login ----------
      // Full URL, because this test runs in a browser project whose
      // baseURL is the web address, not the API address.

      // ---------- 2. API: get the customer's accounts ----------
      const loginResponse = await request.get(
        `${env.apiBaseUrl}login/${env.username}/${env.password}`,
        { headers: { Accept: 'application/json' } },
      );

      expect(loginResponse.status()).toBe(200);
      const customer = (await loginResponse.json()) as Customer;

      const accountResponse = await request.get(
        `${env.apiBaseUrl}customers/${customer.id}/accounts`,
        { headers: { Accept: 'application/json' } },
      );

      expect(accountResponse.status()).toBe(200);
      const accounts = (await accountResponse.json()) as Account[];
      const apiAccountIds = accounts.map((account) => String(account.id)).sort();

      //Put the account ids from API in the report for easy comparison with the UI account ids.
      await test.info().attach('API Response - account ids', {
        body: JSON.stringify(accounts, null, 2),
        contentType: 'application/json',
      });

      //---------- 3. UI: log in and open Accounts Overview ----------
      await page.goto('index.htm');
      await page.locator('input[name="username"]').fill(env.username);
      await page.locator('input[name="password"]').fill(env.password);
      await page.getByRole('button', { name: 'Log In' }).click();

      // ---------- 4. UI: check the accounts displayed ----------

      await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeVisible();
      const accountLinks = page.locator('#accountTable').getByRole('link');
      // The table is filled after the page loads, so wait for the first link.
      await expect(accountLinks.first()).toBeVisible();
      const uiAccountIds = (await accountLinks.allTextContents()).map((text) => text.trim()).sort();

      // ---------- 5. Check: screen matches API ----------
      expect(uiAccountIds).toEqual(apiAccountIds);
    },
  );
});
