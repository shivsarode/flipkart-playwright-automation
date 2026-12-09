
const BasePage = require('./basePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);

    this.loginCloseButton = page
      .getByRole('button', { name: '\u2715' })
      .or(page.getByText('\u2715'))
      .first();

    this.searchBox = page.locator('input[name="q"]').first();
  }

  async openWebsite() {
    await this.navigate('https://www.flipkart.com');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async closeLoginPopup() {
    try {
      await this.loginCloseButton.waitFor({
        state: 'visible',
        timeout: 5000
      });

      await this.loginCloseButton.click({
        timeout: 5000
      });
    } catch (error) {
      // Login popup was not displayed.
    }
  }

  async searchProduct(productName) {
    await this.searchBox.waitFor({
      state: 'visible',
      timeout: 15000
    });

    await this.searchBox.fill(productName);

    try {
      await this.searchBox.press('Enter', {
        timeout: 5000
      });
    } catch (error) {
      const searchButton = this.page
        .locator('button[type="submit"]')
        .first();

      await searchButton.click({
        timeout: 10000
      });
    }

    await this.page.waitForURL(/\/search/, {
      timeout: 30000
    });

    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = HomePage;
