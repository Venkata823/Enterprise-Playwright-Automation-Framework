/**
 * ============================================================================
 * playwright.config.ts  -  Main settings file for the test runner
 * ============================================================================
 *
 * PURPOSE
 * -------
 * Every "npx playwright test" run reads this file first. It decides:
 *   - where the tests are
 *   - which application address to test (from config/env.ts)
 *   - timeouts, retries, and how many tests run at the same time
 *   - which reports to create and what evidence to keep on failure
 *   - which browsers to use (projects)
 *
 * The same file works on your laptop and in the CI pipeline. Settings that
 * must differ between the two use the isCI value below.
 *
 * HOW TO USE
 * ----------
 *   npx playwright test                    all tests, all projects
 *   npx playwright test --project=api      only the API project
 *   npx playwright test --list             list tests without running them
 *   npm run test:stage                     run against .env.stage
 *
 * TIME VALUES
 * -----------
 * All times are in milliseconds. 30_000 = 30,000 ms = 30 seconds.
 * The "_" is only a separator to make the number easier to read.
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// IMPORTS
// ---------------------------------------------------------------------------

// defineConfig: wraps the settings and gives auto-complete and type checks,
//   so a wrong setting name shows a red underline in the editor.
// devices: a built-in list of ready browser settings (window size, browser
//   type), such as 'Desktop Chrome'.
import { defineConfig, devices } from '@playwright/test';

// env: our own settings from config/env.ts (env.baseUrl, env.apiBaseUrl).
// Importing it runs config/env.ts once: it reads TEST_ENV, loads the matching
// .env file, checks the values, and stops with a clear error if one is missing.
// No ".ts" at the end of the path; TypeScript finds the file by itself.
import { env } from './config/env';

// ---------------------------------------------------------------------------
// HELPER VALUES
// ---------------------------------------------------------------------------

// GitHub Actions sets the environment variable CI to "true" on its machines.
// On your laptop it is not set.
// "!!" turns any value into true or false, so isCI is true only on CI.
const isCI = !!process.env.CI;

// File patterns for tests that need no browser.
// "**" means "any folders", so this matches any file inside tests/api/ or
// tests/db/. Browser projects use this list to skip those tests.
const nonUiTests = ['**/tests/api/**', '**/tests/db/**'];

// ---------------------------------------------------------------------------
// SETTINGS
// ---------------------------------------------------------------------------

// "export default" makes this the main thing the file gives out.
// Playwright reads it automatically.
export default defineConfig({
  // Folder where Playwright looks for test files (names ending in .spec.ts).
  testDir: './tests',

  // ---------- Timeouts ----------
  // Separate timeouts make errors precise: the message says whether a whole
  // test, a check, a click, or a page load was too slow.

  // Longest time for one whole test. Over this, the test fails.
  timeout: 30_000,

  // How long an assertion keeps retrying before it fails.
  // Example: expect(button).toBeVisible() checks again and again for up to
  // 5 seconds, which handles pages that take a moment to update.
  expect: { timeout: 5_000 },

  // ---------- Speed and stability ----------

  // Run all tests at the same time, even tests inside the same file.
  // Faster, but every test must be independent: no test may rely on
  // another test running first.
  fullyParallel: true,

  // test.only runs one test and skips all others. Useful while debugging,
  // dangerous if committed by mistake. On CI, the run fails if one is found.
  forbidOnly: isCI,

  // Re-run a failed test automatically.
  // CI: 2 retries, to absorb rare network problems. A test that passes only
  //     on retry is marked "flaky" in the report, so it is still visible.
  // Laptop: 0 retries, so you see a failure at once.
  // (condition ? a : b means "if condition, use a, otherwise b".)
  retries: isCI ? 2 : 0,

  // How many tests run at the same time (each runner is a "worker").
  // CI: 2, because GitHub machines have 2 CPU cores.
  // Laptop: undefined, so Playwright chooses based on your computer.
  workers: isCI ? 2 : undefined,

  // ---------- Reports ----------
  // A list of reporters. Each reporter is a small list: [name, options].
  //   list    prints each test and its result in the terminal (laptop)
  //   github  shows failures as notes on the GitHub run page (CI)
  //   html    builds the playwright-report/ folder (both).
  //           Open it with: npm run report
  //   open: 'never'  do not open the browser by itself after the run
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  // ---------- Example tests ----------
  // Learning/demo tests are tagged @example. They are left out of normal runs
  // (and CI), so the report shows only real checks.
  // Run them with: npm run test:examples
  grepInvert: process.env.RUN_EXAMPLES ? undefined : /@example/,

  // ---------- Settings shared by all projects ----------
  // Everything in "use" applies to every project below, unless a project
  // sets its own value.
  use: {
    // Start address of the application, from the env file.
    // Tests write page.goto('index.htm') and Playwright adds this in front.
    // Switching environment changes only this value; tests stay the same.
    baseURL: env.baseUrl,

    // The HTML attribute that page.getByTestId('x') looks for.
    // Developers add data-testid="x" to an element to give tests a stable
    // handle that does not change when the design changes.
    testIdAttribute: 'data-testid',

    // Longest time for one action, such as a click or typing into a field.
    actionTimeout: 10_000,

    // Longest time for a page to load.
    navigationTimeout: 30_000,

    // Evidence for debugging. Files go to test-results/ and are linked from
    // the HTML report. Kept only when useful, so passing runs stay fast.

    // Trace: a full recording (screenshot of every step, page structure,
    // network calls). Recorded only when a failed test is retried.
    // Open it from the HTML report or with: npx playwright show-trace <file>
    //Available options to record a trace:
    //'on-first-retry' - Record a trace only when retrying a test for the first time.
    //on-all-retries' - Record traces for all test retries.
    //'off' - Do not record a trace.
    //'on' - Record a trace for each test. (not recommended as it's performance heavy)
    //'retain-on-failure' - Record a trace for each test, but remove it from successful test runs.
    trace: 'on-first-retry',

    // Picture of the page at the moment a test fails.
    screenshot: 'only-on-failure',

    // Video of the test. Recorded, but kept only if the test failed.
    video: 'retain-on-failure',
  },

  // ---------- Projects ----------
  // A project is one set of settings. Playwright runs the matching tests once
  // per project. Select one with: npx playwright test --project=<name>
  projects: [
    {
      // Google Chrome and Microsoft Edge use this browser engine.
      name: 'chromium',
      // Skip API and database tests; they need no browser.
      testIgnore: nonUiTests,
      // "..." (spread) copies all the ready Desktop Chrome settings here.
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Mozilla Firefox.
      name: 'firefox',
      testIgnore: nonUiTests,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      // WebKit is the engine inside Safari, so it covers Mac and iPhone users.
      name: 'webkit',
      testIgnore: nonUiTests,
      use: { ...devices['Desktop Safari'] },
    },
    {
      // API tests: no browser is opened, so they are fast.
      name: 'api',
      // Run only test files inside tests/api/.
      testMatch: '**/tests/api/**/*.spec.ts',
      // Override the shared baseURL with the API address, so API tests write
      // request.get('customers/12212/accounts').
      use: { baseURL: env.apiBaseUrl },
    },
  ],
});
