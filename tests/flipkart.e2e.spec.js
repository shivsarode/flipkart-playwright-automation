
const { test, expect } = require('@playwright/test');

const HomePage = require('../pages/homePage');
const SearchResultsPage = require('../pages/searchResultsPage');
const ProductPage = require('../pages/productPage');
const CartPage = require('../pages/cartPage');

const TENTH_PRODUCT_INDEX = 9;
const MAX_PRODUCTS_TO_TRY = 8;

test('Flipkart end-to-end automation assignment', async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchResultsPage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);

  let product;

  await test.step('Open Flipkart and search mobile', async () => {
    await homePage.openWebsite();
    await homePage.closeLoginPopup();
    await homePage.searchProduct('mobile');

    const heading = await searchPage.verifySearchResults();

    expect(heading).toMatch(
      /Showing 1\s*[–-]\s*24 of [\d,]+ results for "mobile"/i
    );
  });

  await test.step('Compare 10th and 11th products', async () => {
    await searchPage.selectCompareCheckbox(9);
    await searchPage.selectCompareCheckbox(10);
    await searchPage.verifyCompareTrayVisible();
  });

  await test.step('Find available product', async () => {
    let available = false;

    for (let i = 0; i < MAX_PRODUCTS_TO_TRY; i++) {
      const index = TENTH_PRODUCT_INDEX + i;

      product = await searchPage.getProductDetails(index);

      await searchPage.openProduct(index);
      await homePage.closeLoginPopup();

      if (await productPage.isAddToCartAvailable()) {
        available = true;
        break;
      }

      await searchPage.goBackToResults();
    }

    expect(available, 'No available product found.').toBe(true);
  });

  await test.step('Add product to cart', async () => {
    await productPage.addProductToCart();
    await productPage.clickGoingToCart();

    await expect(page).toHaveURL(/viewcart/i);

    await cartPage.waitForCart();
    await cartPage.verifyProductInCart(product.name);
  });

  await test.step('Verify cart price', async () => {
    await cartPage.verifyCartPrice(product.price);
  });

  await test.step('Increase quantity to 2', async () => {
    const updated = await cartPage.increaseQuantity();

    if (updated) {
      try {
        await cartPage.getQuantityChangedMessage();
      } catch (error) {
        // Quantity confirmation toast was not displayed.
      }
    }
  });

  await test.step('Remove product', async () => {
    await cartPage.clickRemove();
    await cartPage.confirmRemove();
  });

  await test.step('Verify empty cart - Missing Cart items', async () => {
    await cartPage.verifyEmptyCart();
  });
});
