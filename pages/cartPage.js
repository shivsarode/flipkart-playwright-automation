
const { expect } = require('@playwright/test');
const BasePage = require('./basePage');

class CartPage extends BasePage {
  constructor(page) {
    super(page);

    this.verifiedProductName = null;

    this.totalAmountRow = page
      .getByText('Total Amount', { exact: true })
      .first()
      .locator('xpath=ancestor::div[contains(., "\u20B9")][1]');

    this.quantityOne = page.getByText(/Qty:\s*1/i).first();
    this.quantityTwo = page.getByText(/Qty:\s*2/i).first();

    this.removeOption = page.getByText('Remove', {
      exact: true
    }).first();

    this.emptyCartHeading = page
      .getByText(/Missing Cart items\?/i)
      .first();
  }

  async waitForCart() {
    await expect(this.totalAmountRow).toBeVisible({
      timeout: 15000
    });
  }

  async verifyProductInCart(productName) {
    this.verifiedProductName = productName;

    await this.waitForCart();

    const bodyText = await this.page.locator('body').innerText();

    const keywords = productName
      .split(/[\s(]+/)
      .filter(word => word.length > 1)
      .slice(0, 3);

    const matched = keywords.filter(word =>
      bodyText.toLowerCase().includes(word.toLowerCase())
    );

    expect(matched.length).toBeGreaterThanOrEqual(
      Math.min(2, keywords.length)
    );
  }

  async getTotalAmount() {
    await this.waitForCart();

    const totalText = await this.totalAmountRow.innerText();

    return this.extractPrice(totalText);
  }

  async verifyCartPrice(listingPrice) {
    const cartTotal = await this.getTotalAmount();
    const difference = cartTotal - listingPrice;

    expect(cartTotal).toBeGreaterThanOrEqual(listingPrice);

    return {
      listingPrice,
      cartTotal,
      difference
    };
  }

  async increaseQuantity() {
    await expect(this.quantityOne).toBeVisible();

    try {
      const quantitySelector = this.quantityOne.locator(
        'xpath=../../..'
      );

      await quantitySelector.click();

      const optionTwo = this.page.getByText('2', {
        exact: true
      }).last();

      await optionTwo.waitFor({
        state: 'visible',
        timeout: 5000
      });

      await optionTwo.click();

      await expect(this.quantityTwo).toBeVisible({
        timeout: 10000
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  async getQuantityChangedMessage() {
    const escapedName = (this.verifiedProductName || '')
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const message = this.page.getByText(
      new RegExp(
        `You've changed\\s*['’]${escapedName}['’]\\s*QUANTITY\\s*to\\s*['’]?2['’]?`,
        'i'
      )
    ).first();

    await expect(message).toBeVisible({
      timeout: 10000
    });

    return await message.innerText();
  }

  async clickRemove() {
    await expect(this.removeOption).toBeVisible();
    await this.removeOption.click();
  }

  async confirmRemove() {
    const dialog = this.page.getByRole('dialog').first();
    const removeButton = dialog.getByText(/Remove/i).last();

    try {
      await removeButton.waitFor({
        state: 'visible',
        timeout: 3000
      });

      await removeButton.click();
    } catch (error) {
      // No website confirmation popup appeared.
    }
  }

  async verifyEmptyCart() {
    await expect(this.emptyCartHeading).toBeVisible({
      timeout: 20000
    });
  }
}

module.exports = CartPage;
