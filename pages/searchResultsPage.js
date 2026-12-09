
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
    const card = this.productCards.nth(index);

    await expect(card).toBeVisible();
    await card.scrollIntoViewIfNeeded();

    return card;
  }

  async verifySearchResults() {
    await expect(this.resultsHeading).toBeVisible();

    const actual = (await this.resultsHeading.innerText()).trim();

    console.log('Live search heading:', actual);

    await expect(this.productCards.nth(10)).toBeVisible();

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
      throw new Error(
        `Unable to extract product details at index ${index}`
      );
    }

    return { name, price };
  }

  async selectCompareCheckbox(index) {
    const card = await this.getCard(index);
    const productId = await card.getAttribute('data-id');

    if (!productId) {
      throw new Error(`Product ID missing at index ${index}`);
    }

    const stableCard = this.page
      .locator(`div[data-id="${productId}"]`)
      .first();

    const checkbox = stableCard.locator('input[type="checkbox"]');

    if (await checkbox.isChecked().catch(() => false)) {
      return;
    }

    await stableCard
      .getByText('Add to Compare', { exact: true })
      .click();

    await expect(checkbox).toBeChecked();

    console.log(`Product ${index + 1} selected for comparison.`);
  }

  async verifyCompareTrayVisible() {
    await expect(this.compareTray).toBeVisible();
    console.log('Compare tray is visible.');
  }

  async openProduct(index) {
    const card = await this.getCard(index);
    const link = card.locator('a[href*="/p/"]').first();

    await link.evaluate(element => {
      element.removeAttribute('target');
    });

    await link.click({ noWaitAfter: true });

    await this.page.waitForURL(/\/p\//, {
      waitUntil: 'domcontentloaded'
    });

    console.log('Product page opened:', this.page.url());
  }

  async goBackToResults() {
    await this.page.goBack({
      waitUntil: 'domcontentloaded'
    });

    await expect(this.resultsHeading).toBeVisible();
    await expect(this.productCards.nth(10)).toBeVisible();
  }
}

module.exports = SearchResultsPage;
