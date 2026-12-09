
const { expect } = require('@playwright/test');
const BasePage = require('./basePage');

class ProductPage extends BasePage {
  constructor(page) {
    super(page);

    this.addToCartButton = page
      .getByRole('button', { name: /add to cart/i })
      .or(page.getByText(/^add to cart$/i))
      .or(
        page.locator(
          '[aria-label*="add to cart" i], [data-testid*="add-to-cart" i], button:has-text("Add to cart")'
        )
      )
      .first();

    this.notifyMeButton = page
      .getByText(/notify me/i)
      .first();

    this.buyNowButton = page
      .getByText(/^buy now$/i)
      .first();

    this.goingToCartButton = page
      .getByRole('button', {
        name: /(go|going) to cart/i
      })
      .or(page.getByText(/^(go|going) to cart$/i))
      .first();
  }

  async isAddToCartAvailable() {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(1500);

    if (await this.notifyMeButton.isVisible().catch(() => false)) {
      return false;
    }

    const selectors = [
      'button:has-text("Add to cart")',
      '[role="button"]:has-text("Add to cart")',
      '[aria-label*="add to cart" i]',
      '[data-testid*="add-to-cart" i]'
    ];

    for (const selector of selectors) {
      const locator = this.page.locator(selector).first();

      if (await locator.isVisible().catch(() => false)) {
        return true;
      }
    }

    if (await this.addToCartButton.isVisible().catch(() => false)) {
      return true;
    }

    if (await this.buyNowButton.isVisible().catch(() => false)) {
      return false;
    }

    await this.printCartDebugInfo();

    return false;
  }

  async printCartDebugInfo() {
    const lines = await this.page.evaluate(() => {
      const rows = [];

      document
        .querySelectorAll(
          '[role], [aria-label], [title], [data-testid], button, a'
        )
        .forEach((el) => {
          const row = [
            el.tagName,
            el.getAttribute('role'),
            el.getAttribute('aria-label'),
            el.getAttribute('title'),
            el.getAttribute('data-testid'),
            el.getAttribute('href'),
            (el.textContent || '').trim().slice(0, 50)
          ].join(' | ');

          if (/cart|buy|add|notify/i.test(row)) {
            rows.push(row);
          }
        });

      return rows.slice(0, 30);
    });

    console.log(`DEBUG URL: ${this.page.url()}`);
    console.log(`DEBUG elements:\n${lines.join('\n')}`);
  }

  async addProductToCart() {
    const available = await this.isAddToCartAvailable();

    expect(
      available,
      'Add to Cart must be available before adding product'
    ).toBe(true);

    await this.addToCartButton.click({
      timeout: 10000
    });

    await this.goingToCartButton.waitFor({
      state: 'visible',
      timeout: 15000
    });

    return true;
  }

  async clickGoingToCart() {
    await this.goingToCartButton.click({
      timeout: 10000
    });
  }
}

module.exports = ProductPage;
