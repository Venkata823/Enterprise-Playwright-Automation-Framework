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
