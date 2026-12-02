/**
 * ============================================================================
 * scripts/setup.mjs  -  One-command setup for a new machine
 * ============================================================================
 *
 * Run after cloning (or after pulling changes to package-lock.json):
 *
 *   npm run setup
 *
 * What it does, in order:
 *   1. Checks the Node.js version.
 *   2. Installs every package at the exact versions in package-lock.json
 *      (npm ci). This also turns on the Husky pre-commit check.
 *   3. Downloads the Playwright browsers that match the installed
 *      Playwright version.
 *   4. Creates .env.qa and .env.stage from .env.example if they are missing.
 *      Existing env files are never overwritten. Lists any empty values
 *      that you still need to fill in.
 *   5. Runs npm run verify (typecheck, lint, format check).
 *
 * Why a plain .mjs file: it uses only Node.js built-in modules, so it can
 * run BEFORE any package is installed. It works on Windows, macOS and Linux.
 *
 * It is safe to run again at any time.
 *
 * What it cannot do:
 *   - Git never runs code during a clone, so this must be run by hand once.
 *   - It cannot fill in secrets (user names, passwords). They are never in
 *     Git; you add them to your env files yourself.
 * ============================================================================
 */

import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync } from 'node:fs';

// Lowest Node.js major version this framework supports.
const MIN_NODE_MAJOR = 20;

// Env files to create from .env.example when they do not exist yet.
const ENV_FILES = ['.env.qa', '.env.stage'];

// Print a step title.
function title(text) {
  console.log(`\n=== ${text} ===`);
}

// Run a command and show its output. Stop the setup if it fails.
function run(command) {
  console.log(`> ${command}`);
  try {
    execSync(command, { stdio: 'inherit' });
  } catch {
    console.error(`\nSetup stopped: "${command}" failed. Read the message above.`);
    process.exit(1);
  }
}

// Return the names of settings that have no value in an env file,
// for example "TEST_PASSWORD=".
function emptyKeys(file) {
  return readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .filter((line) => line.endsWith('='))
    .map((line) => line.slice(0, -1));
}

// ---------------------------------------------------------------------------
// 1. Node.js version
// ---------------------------------------------------------------------------
title('1/5 Checking Node.js version');
const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < MIN_NODE_MAJOR) {
  console.error(
    `Node.js ${process.versions.node} is too old. Install Node.js ${MIN_NODE_MAJOR} or newer (LTS) from nodejs.org.`,
  );
  process.exit(1);
}
console.log(`Node.js ${process.versions.node} - OK`);

// ---------------------------------------------------------------------------
// 2. Packages
// ---------------------------------------------------------------------------
title('2/5 Installing packages (exact versions from package-lock.json)');
run('npm ci');

// ---------------------------------------------------------------------------
// 3. Browsers
// ---------------------------------------------------------------------------
title('3/5 Installing Playwright browsers');
run('npx playwright install');

// ---------------------------------------------------------------------------
// 4. Env files
// ---------------------------------------------------------------------------
title('4/5 Creating env files');
if (!existsSync('.env.example')) {
  console.error('Setup stopped: .env.example is missing. Pull the latest code and try again.');
  process.exit(1);
}
const toFill = [];
for (const file of ENV_FILES) {
  if (existsSync(file)) {
    console.log(`${file} already exists - kept as it is`);
  } else {
    copyFileSync('.env.example', file);
    console.log(`${file} created from .env.example`);
  }
  for (const key of emptyKeys(file)) {
    toFill.push(`${file}: ${key}`);
  }
}

// ---------------------------------------------------------------------------
// 5. Checks
// ---------------------------------------------------------------------------
title('5/5 Running checks');
run('npm run verify');

console.log('\nSetup complete.');
if (toFill.length > 0) {
  console.log('\nFill in these empty values before running tests:');
  for (const item of toFill) {
    console.log(`  - ${item}`);
  }
}
console.log('\nRun the smoke tests:  npm run test:smoke\n');
