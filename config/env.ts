/**
 * ============================================================================
 * config/env.ts  -  Environment settings loader
 * ============================================================================
 *
 * PURPOSE
 * -------
 * Loads the settings (URLs, users, passwords) for ONE environment, checks
 * that none are missing, and gives them to the rest of the framework as a
 * typed, read-only object called "env".
 *
 * This file is CODE and is committed to Git.
 * The VALUES live in .env.qa, .env.stage, ... in the project root.
 * Those files are NOT committed (see .gitignore).
 *
 * HOW TO USE
 * ----------
 * Choose the environment from outside the code with TEST_ENV:
 *
 *   npm run test:qa        -> loads .env.qa
 *   npm run test:stage     -> loads .env.stage
 *   npx playwright test    -> TEST_ENV not set, so loads .env.qa (default)
 *
 * TEST_ENV is not case-sensitive: QA and qa both load .env.qa.
 *
 * Use the settings in another file:
 *
 *   import { env } from './config/env';
 *   env.baseUrl      // https://parabank.parasoft.com/parabank/
 *
 * To add a new environment, create .env.<name> with the same keys as
 * .env.example. No code change is needed.
 *
 * KEY TERMS
 * ---------
 * process
 *   A built-in Node.js object that represents the running program.
 *
 * process.env
 *   The list of environment variables given to the program from outside,
 *   as NAME -> value pairs. Every value is text, or undefined if not set.
 *
 * process.env.TEST_ENV
 *   Our own variable that names the environment to use, such as "qa".
 *
 * process.cwd()
 *   "Current working directory": the folder the command was run from.
 *   Here it is the project root, where the .env files are.
 *
 * path (from 'node:path')
 *   Node.js's built-in tool for building file paths. "node:" means it
 *   comes with Node.js and is not installed from npm.
 *
 * path.resolve(a, b)
 *   Joins parts into one full path with the right slashes for Windows or
 *   Linux. Example: E:\QE_Job\Playwright + .env.qa
 *                -> E:\QE_Job\Playwright\.env.qa
 *
 * dotenv
 *   An npm package that reads a .env file and copies each NAME=value line
 *   into process.env. If the file does not exist (as on CI), it does nothing.
 *
 * ??  (nullish coalescing)
 *   "Use the left value; if it is missing, use the right value."
 *   process.env.TEST_ENV ?? 'qa'  ->  TEST_ENV, or 'qa' if not set.
 *
 * .toLowerCase()
 *   Turns text into small letters, so "QA" becomes "qa".
 *
 * `text ${value}`  (backticks, template literal)
 *   Text that can include a variable. Only backticks replace ${...};
 *   single and double quotes print ${...} as plain characters.
 *
 * throw new Error(...)
 *   Stops the program at once with a message. Used here to fail fast when
 *   a setting is missing, instead of failing later in a confusing way.
 *
 * condition ? a : b  (ternary)
 *   Short if/else: if the condition is true, use a; otherwise use b.
 *
 * export
 *   Makes "env" available to other files, such as playwright.config.ts.
 *
 * as const
 *   Makes every value read-only, so no code can change a setting later.
 *
 * RULES
 * -----
 * 1. Never write a URL, user name or password in this file. Only names.
 * 2. Every key used here must also be listed in .env.example.
 * 3. Base URLs must end with "/", and test paths must not start with "/".
 *    withTrailingSlash() adds the "/" if someone forgets it.
 * ============================================================================
 */

import path from 'node:path';
import dotenv from 'dotenv';

const envName = (process.env.TEST_ENV ?? 'qa').toLowerCase();

dotenv.config({ path: path.resolve(process.cwd(), `.env.${envName}`), quiet: true });

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `Missing setting "${name}" for environment "${envName}". ` +
        `Add it to .env.${envName} (see .env.example) or set it in the pipeline.`,
    );
  }

  return value;
}

function withTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}

export const env = {
  name: envName,
  baseUrl: withTrailingSlash(required('BASE_URL')),
  apiBaseUrl: withTrailingSlash(required('API_BASE_URL')),
  username: required('TEST_USERNAME'),
  password: required('TEST_PASSWORD'),
} as const;
