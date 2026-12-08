class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigate(url) {
    await this.page.goto(url);
  }

  async getPageTitle() {
    return await this.page.title();
  }

  // "₹57,999" -> 57999
  extractPrice(text) {
    const match = text.match(/\u20B9\s*([\d,]+)/);
    if (!match) {
      throw new Error(`No price found in text: "${text}"`);
    }
    return Number(match[1].replace(/,/g, ''));
  }
}

module.exports = BasePage;