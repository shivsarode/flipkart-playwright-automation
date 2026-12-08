
const { expect } = require('@playwright/test');
const BasePage = require('./basePage');

class SearchResultsPage extends BasePage {
  constructor(page) {
    super(page);

    this.resultsHeading = page
      .getByText(
        /Showing 1 [\u2013-] 24 of [\d,]+ results for "mobile"/i
      )
      .first();

    this.productCards = page.locator('div[data-id]');
    this.compareTray = page.getByText(/^compare$/i).first();
  }

  async getCard(index) {
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const card = this.page.locator('div[data-id]').nth(index);

        await expect(card).toBeVisible({ timeout: 5000 });
        await card.scrollIntoViewIfNeeded({ timeout: 5000 });

        return card;
      } catch (error) {
        console.log(`Product card ${index + 1}: retry ${attempt}/4`);

        if (attempt === 4) throw error;

        await this.page.waitForTimeout(1000);
      }
    }
  }

  async verifySearchResults() {
    await expect(this.resultsHeading).toBeVisible({ timeout: 15000 });

    const actual = (await this.resultsHeading.innerText()).trim();

    console.log('Live search heading:', actual);

    await expect(this.productCards.nth(10)).toBeVisible({
      timeout: 15000
    });

    return actual;
  }

  async getProductDetails(index) {
    const card = await this.getCard(index);
    const cardText = await card.innerText();

    const lines = cardText
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    const name = lines.find(line =>
      line.length > 5 &&
      !/^add to compare$/i.test(line) &&
      !/^compare$/i.test(line)
    );

    const price = this.extractPrice(cardText);

    if (!name || !price) {
      throw new Error(`Unable to extract product details at index ${index}`);
    }

    return { name, price };
  }

  async selectCompareCheckbox(index) {
    const card = await this.getCard(index);

    // Capture the unique product ID before the page re-renders.
    const productId = await card.getAttribute('data-id');

    if (!productId) {
      throw new Error(`Product ID missing for product ${index + 1}`);
    }

    const stableCard = this.page.locator(
      `div[data-id="${productId}"]`
    ).first();

    const productName = await stableCard.innerText();

    const checkbox = stableCard.locator('input[type="checkbox"]');

    if (await checkbox.isChecked().catch(() => false)) {
      console.log(`Product ${index + 1} is already selected.`);
      return;
    }

    const compareLabel = stableCard.getByText(
      'Add to Compare',
      { exact: true }
    );

    await expect(compareLabel).toBeVisible({ timeout: 10000 });
    await compareLabel.click();

    // Verify the same product after the DOM re-render.
    await expect.poll(
      async () => {
        const currentCard = this.page.locator(
          `div[data-id="${productId}"]`
        ).first();

        return currentCard.locator('input[type="checkbox"]')
          .isChecked()
          .catch(() => false);
      },
      { timeout: 12000 }
    ).toBe(true);

    console.log(`Product ${index + 1} selected for comparison: ${productName
      .split('\n')[0]}`);
  }

  async verifyCompareTrayVisible() {
    await expect(this.compareTray).toBeVisible({
      timeout: 15000
    });

    console.log('Compare tray is visible.');
  }

  async openProduct(index) {
    const card = await this.getCard(index);
    const link = card.locator('a[href*="/p/"]').first();

    await expect(link).toBeVisible({ timeout: 10000 });

    await link.evaluate(element => {
      element.removeAttribute('target');
    });

    await link.click();

    await this.page.waitForURL(/\/p\//, {
      timeout: 20000
    });

    await this.page.waitForLoadState('domcontentloaded');
  }

  async goBackToResults() {
    await this.page.goBack({
      waitUntil: 'domcontentloaded',
      timeout: 20000
    });

    await expect(this.resultsHeading).toBeVisible({
      timeout: 15000
    });

    await expect(this.productCards.nth(10)).toBeVisible({
      timeout: 15000
    });
  }
}

module.exports = SearchResultsPage;
