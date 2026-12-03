import { test, expect } from '@playwright/test';

test.describe('REST API', () => {
  test(
    'answers a request for customer accounts',
    {
      tag: ['@smoke', '@api'],
      // Custom annotation: links this test to its requirement (traceability).
      annotation: { type: 'story', description: 'PB-102: API returns customer accounts' },
    },
    async ({ request }) => {
      // "request" is Playwright's API client (no browser).
      // The "api" project's baseURL is added in front, so this calls
      // .../parabank/services/bank/customers/12212/accounts
      const response = await request.get('customers/12212/accounts', {
        headers: { Accept: 'application/json' },
      });

      // The response status code must be 200.
      expect(response.status()).toBe(200);

      const accounts: unknown = await response.json();
      expect(Array.isArray(accounts)).toBe(true);
    },
  );
});
