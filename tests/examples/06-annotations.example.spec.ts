// tests/examples/06-annotations.example.spec.ts
// LEARNING EXAMPLE: shows every built-in annotation in one place.
// Tagged @example, so it does NOT run in normal runs or CI.
// Run it with: npm run test:examples
//
// Built-in annotations:
//   test.skip(condition, reason)  do not run when the condition is true
//   test.fixme(...)               known broken; do not run until fixed
//   test.slow()                   give this test 3x the normal timeout
//   test.fail()                   test is EXPECTED to fail (proves a known bug exists);
//                                 it is reported as failed if it ever passes
// Custom annotation:
//   annotation: { type, description }  free text shown in the report (story, issue, risk)
//
// Rule: skip / fixme / fail always carry a ticket ID, so no check is hidden without a reason.
//
// Expected result: 4 passed, 8 skipped (3 browsers x 4 tests).

import { test, expect } from '@playwright/test';

test.describe('Annotation examples', { tag: '@example' }, () => {
  test('conditional skip: only runs in Chromium', async ({ page, browserName }) => {
    // eslint-disable-next-line playwright/no-skipped-test -- intentional browser-specific skip
    test.skip(browserName !== 'chromium', 'Chromium-only check');
    await page.goto('index.htm');
    await expect(page).toHaveTitle(/ParaBank/);
  });

  test('slow: gets three times the normal timeout', async ({ page }) => {
    test.slow();
    await page.goto('index.htm');
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
  });

  test(
    'fail: proves a known bug still exists',
    { annotation: { type: 'issue', description: 'DEMO-101: page title has no "Home" word' } },
    async ({ page }) => {
      test.fail();
      await page.goto('index.htm');
      await expect(page).toHaveTitle(/Home/, { timeout: 2_000 });
    },
  );

  test.fixme('fixme: transfer limit check, waiting for DEMO-102', async ({ page }) => {
    await page.goto('transfer.htm');
    await expect(page.locator('#amount')).toBeVisible();
  });
});
