// import {test, expect, Page, Browser, BrowserContext} from '@playwright/test';

// const BASE_URL = 'https://www.saucedemo.com/';

// const USERNAME = 'standard_user';
// const PASSWORD = 'secret_sauce';

// // =====================================================
// // TEST 1: PAGE FIXTURE
// // Single browser tab
// // =====================================================

// test ('PAGE fixture - single tab interaction', async ({page})=>{

//     //Playwright automatically provided page object

//     await page.goto(BASE_URL);
// // Login
//     await page.locator('[data-test="username"]').fill(USERNAME);
//     await page.locator('[data-test="password"]').fill(PASSWORD);
//     await page.locator('[data-test="login-button"]').click();

//     // Validate successful login
//     await expect(page).toHaveURL(/inventory/);

//     await expect(
//         page.getByText('Products', { exact: true })
//     ).toBeVisible();

//     // Interact with application
//     await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

//     await expect(
//         page.locator('.shopping_cart_badge')
//     ).toHaveText('1');

//     console.log('PAGE fixture test completed');

// });

// // =====================================================
// // TEST 2: CONTEXT FIXTURE
// // Multiple tabs in the same browser session
// // =====================================================

// test ('CONTEXT fixture - Multiple tabs interation', async ({context}) => {

//     //Create first tab

//     const page1 = await context.newPage();

//     await page1.goto(BASE_URL);
//     // Login through first tab
//     await page1.locator('[data-test="username"]').fill(USERNAME);
//     await page1.locator('[data-test="password"]').fill(PASSWORD);
//     await page1.locator('[data-test="login-button"]').click();

//     await expect(page1).toHaveURL(/inventory/);

//     //Create second tab

//     const pagePromise = await context.waitForEvent('page');

//      await page1.evaluate(() => {
//         window.open('https://www.saucedemo.com/', '_blank');
//     });

//     const page2: Page = pagePromise;

//     await page2.waitForLoadState('domcontentloaded')

//     //Interact with each tab

//     await page1.bringToFront();

//     await expect(page1).toHaveURL(/inventory/)

//     await page2.bringToFront();

//      await expect(
//         page2.locator('[data-test="username"]')
//     ).toBeVisible();

// });

// // =====================================================
// // TEST 3: BROWSER FIXTURE
// // Multiple isolated browser contexts
// // =====================================================

// // test ('BROWSER fixture - Multiple independent sessions',async ({browser}) =>{

// //     // Create independent session for User A
// //     const context1 : BrowserContext =

// // });
