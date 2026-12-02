# ParaBank Playwright Framework

Enterprise test automation framework built with Playwright and TypeScript.
Application under test: [ParaBank](https://parabank.parasoft.com/parabank) (banking demo).

## Setup on a new machine

Needs Node.js 20 or newer (LTS) and Git.

```bash
git clone https://github.com/Venkata823/Enterprise-Playwright-Automation-Framework.git
cd Enterprise-Playwright-Automation-Framework
npm run setup
```

`npm run setup` (file `scripts/setup.mjs`) does everything in one command:

1. Checks the Node.js version.
2. Installs the exact package versions from `package-lock.json` (`npm ci`) and turns on the pre-commit check.
3. Downloads the Playwright browsers.
4. Creates `.env.qa` and `.env.stage` from `.env.example` if they are missing, and lists any empty values.
5. Runs `npm run verify`.

Then fill in any empty values it lists (for example `TEST_USERNAME`, `TEST_PASSWORD`).
Secrets are never in Git, so this one step is always by hand.

Run `npm run setup` again after pulling a change to `package-lock.json`.

### Before switching to another machine

```bash
git status   # must say "nothing to commit"
git push
```

Then on the other machine: `git pull` and `npm run setup`.

## Commands

| Command                | What it does                             |
| ---------------------- | ---------------------------------------- |
| `npm run setup`        | Set up a new machine in one command      |
| `npm test`             | Run all tests                            |
| `npm run test:smoke`   | Run tests tagged `@smoke`                |
| `npm run test:ui-mode` | Open Playwright UI mode                  |
| `npm run report`       | Open the last HTML report                |
| `npm run typecheck`    | Check TypeScript types                   |
| `npm run lint`         | Check code rules                         |
| `npm run format`       | Format all files                         |
| `npm run verify`       | Typecheck + lint + format check together |

## Folder structure

| Folder         | Holds                                              |
| -------------- | -------------------------------------------------- |
| `tests/web`    | UI tests                                           |
| `tests/api`    | API tests                                          |
| `tests/db`     | Database tests                                     |
| `tests/e2e`    | Full business flows across UI and API              |
| `tests/visual` | Screenshot comparison tests                        |
| `config`       | Environment settings loader                        |
| `pages`        | Page objects (locators and actions, no assertions) |
| `components`   | Shared UI parts (header, menus, tables)            |
| `api`          | API clients (`endpoints`) and response `schemas`   |
| `fixtures`     | Custom Playwright fixtures                         |
| `testdata`     | Test data files and data builders                  |
| `utils`        | Helpers and logger                                 |
| `types`        | Shared TypeScript types                            |
| `prompts`      | Prompts and rules for AI coding tools              |
| `scripts`      | Helper scripts, such as `setup.mjs`                |

## Import aliases

Use aliases instead of long relative paths:

```ts
import { LoginPage } from '@pages/LoginPage';
```

Available: `@config`, `@pages`, `@components`, `@api`, `@fixtures`, `@testdata`, `@utils`, `@app-types`.

## Team rules

- `main` is protected. Work on `feature/<ticket>-short-name` branches.
- Every pull request needs one reviewer and a green pipeline (typecheck, lint, tests).
- Commit messages start with `feat:`, `fix:`, `test:` or `chore:`.
- Every Playwright call that returns a promise must have `await`. Lint blocks the commit if not.
- Each test creates its own data and does not depend on another test.
- Assertions go in tests, not in page objects.
- Never commit passwords or env files. Use `.env.example` to list the keys only.
