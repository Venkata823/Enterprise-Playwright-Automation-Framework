# Rules for AI coding agents

This is an enterprise Playwright + TypeScript test framework for the
ParaBank banking demo application. Follow these rules for all code.

## Layers (calls go downward only)

1. tests/ - steps and assertions only
2. fixtures/ - setup and cleanup, given to tests by name
3. pages/, components/, api/ - talk to the application
4. testdata/, config/, utils/, types/ - support

A lower layer never imports from a higher layer.

## Where files go

- UI tests: tests/web/
- API tests: tests/api/
- Full business flows: tests/e2e/
- One page object per screen: pages/
- UI parts used on many screens: components/
- API clients: api/endpoints/
- Settings loader: config/env.ts

## Coding rules

- Every Playwright call that returns a Promise must use await.
- No locators in tests. Put them in a page object or component.
- No expect() in page objects. Assertions belong in tests.
- Locator order: getByRole, getByLabel, getByText, getByTestId, CSS last.
- No URLs, user names or passwords in code. Read them from config/env.ts.
- Base URLs end with "/". Paths in tests do not start with "/".
- Do not use the "any" type.
- Use import aliases such as @pages/LoginPage, not long relative paths.

## Before finishing

Run: npm run verify
It must pass with no errors.

## Configuration

- Values live in one env file per environment in the project root:
  .env.qa, .env.stage. They are not committed (.gitignore has .env*).
- .env.example lists the keys with no values, and is committed.
- The environment is chosen with TEST_ENV (default qa), e.g. npm run test:stage.
- config/env.ts is code only. It loads the file, checks each value with
  required(), and exports a read-only env object.
- Never use process.env.X! (non-null assertion). Add the key to
  required() in config/env.ts instead, so a missing value fails fast.

## Application facts

- baseURL is already set in playwright.config.ts from config/env.ts.
  Use relative paths such as page.goto('index.htm').
- Most ParaBank pages (accounts, transfer, bill pay, loans) need a
  logged-in user. Only the home page and the register page do not.
- Every test needs at least one tag, such as @smoke or @regression.
- There is no login fixture yet (it comes in Phase 4). Do not assume
  fixtures, helpers or files exist; check the project first.
