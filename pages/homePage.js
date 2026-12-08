const BasePage = require('./basePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);

    // \u2715 = ✕ (cross icon)
    this.loginCloseButton = page
      .getByRole('button', { name: '\u2715' })
      .or(page.getByText('\u2715'))
      .first();

    // Page par 2 search inputs hain (ek readonly), isliye role-based locator use kiya
    this.searchBox = page.getByRole('textbox', { name: 'Search for Products, Brands' });
  }

  async openWebsite() {
    await this.navigate('https://www.flipkart.com');
  }

  async closeLoginPopup() {
    try {
      await this.loginCloseButton.waitFor({ state: 'visible', timeout: 8000 });
      await this.loginCloseButton.click();
    } catch (error) {
      console.log('Login popup was not displayed, continuing.');
    }
  }

  async searchProduct(productName) {
    await this.searchBox.click();
    await this.searchBox.fill(productName);
    await this.searchBox.press('Enter');
  }
}

module.exports = HomePage;