
const { expect } = require('@playwright/test');
const BasePage = require('./basePage');

class CartPage extends BasePage {
  constructor(page) {
    super(page);

    this.verifiedProductName = null;
    this.removeDialogMessage = null;
    this.nativeDialogAccepted = false;

    this.totalAmountRow = page
      .getByText('Total Amount', { exact: true })
      .first()
      .locator('xpath=ancestor::div[contains(., "₹")][1]');

    this.quantityOne = page.getByText(/Qty:\s*1/i).first();
    this.quantityTwo = page.getByText(/Qty:\s*2/i).first();

    this.removeOption = page.getByText('Remove', { exact: true }).first();
    this.cancelButton = page.getByText('Cancel', { exact: true }).first();
    this.confirmRemoveButton = page.getByText('Remove', { exact: true }).last();

    this.emptyCartHeading = page.getByText(/Missing Cart items\?/).first();

    this.emptyCartSubText = page
      .getByText(/Login to see the items you added previously/)
      .first();
  }

  async verifyProductInCart(productName) {
    this.verifiedProductName = productName;

    const bodyText = await this.page.locator('body').innerText();

    const keywords = productName
      .split(/[\s(]+/)
      .filter(word => word.length > 1)
      .slice(0, 3);

    const matched = keywords.filter(word =>
      bodyText.toLowerCase().includes(word.toLowerCase())
    );

    console.log('Expected product:', productName);
    console.log('Matched product keywords:', matched);

    expect(matched.length).toBeGreaterThanOrEqual(
      Math.min(2, keywords.length)
    );

    console.log('Product verified in cart.');
  }

  async getTotalAmount() {
    await expect(this.totalAmountRow).toBeVisible({ timeout: 15000 });

    const totalText = await this.totalAmountRow.innerText();
    const amount = this.extractPrice(totalText);

    console.log('Cart total:', amount);

    return amount;
  }

  async verifyCartPrice(listingPrice) {
    const cartTotal = await this.getTotalAmount();
    const difference = cartTotal - listingPrice;

    console.log('Listing price:', listingPrice);
    console.log('Cart total:', cartTotal);
    console.log('Price difference:', difference);

    expect(cartTotal).toBeGreaterThanOrEqual(listingPrice);

    if (difference > 0) {
      console.log(`Additional charges shown in cart: ₹${difference}`);
    }

    return { listingPrice, cartTotal, difference };
  }

  async increaseQuantity() {
    await expect(this.quantityOne).toBeVisible({ timeout: 15000 });

    await this.quantityOne.click();

    // Locate the exact quantity option without matching unrelated page text.
    const optionTwo = this.page
      .locator('div, li')
      .filter({ hasText: /^2$/ })
      .last();

    if (await optionTwo.isVisible().catch(() => false)) {
      await optionTwo.click();
    } else {
      // Fallback: use the visible increment control if the dropdown is unavailable.
      const increaseButton = this.page.getByRole('button', {
        name: /increase quantity|increase|plus/i
      }).first();

      await expect(increaseButton).toBeVisible({ timeout: 5000 });
      await increaseButton.click();
    }

    await expect(this.quantityTwo).toBeVisible({ timeout: 15000 });

    console.log('Quantity successfully changed to 2.');
  }

  async getQuantityChangedMessage() {
    await expect(this.quantityTwo).toBeVisible({ timeout: 10000 });
    return await this.quantityTwo.innerText();
  }

  async clickRemove() {
    await expect(this.removeOption).toBeVisible({ timeout: 10000 });

    this.nativeDialogAccepted = false;
    this.removeDialogMessage = null;

    this.page.once('dialog', async dialog => {
      this.removeDialogMessage = dialog.message();

      console.log('Native remove confirmation:', dialog.message());

      await dialog.accept();
      this.nativeDialogAccepted = true;
    });

    await this.removeOption.click({ timeout: 10000 });

    console.log('Remove action clicked.');
  }

  async verifyRemovePopup() {
    if (this.nativeDialogAccepted) {
      expect(this.removeDialogMessage).toBeTruthy();
      console.log('Native remove confirmation verified.');
      return;
    }

    const dialog = this.page.getByRole('dialog').first();

    if (await dialog.isVisible().catch(() => false)) {
      await expect(dialog.getByText(/Cancel/i)).toBeVisible();
      await expect(dialog.getByText(/Remove/i).last()).toBeVisible();

      console.log('Website remove confirmation verified.');
      return;
    }

    if (await this.emptyCartHeading.isVisible().catch(() => false)) {
      console.log('Product removed directly by website.');
      return;
    }

    throw new Error('Remove confirmation or empty cart state not detected.');
  }

  async confirmRemove() {
    if (this.nativeDialogAccepted) {
      return this.removeDialogMessage;
    }

    const dialog = this.page.getByRole('dialog').first();

    if (await dialog.isVisible().catch(() => false)) {
      await dialog.getByText(/Remove/i).last().click();
      return 'Website confirmation accepted';
    }

    if (await this.emptyCartHeading.isVisible().catch(() => false)) {
      return 'Product removed directly by website';
    }

    throw new Error('No remove confirmation action was available.');
  }

  async verifyEmptyCart() {
    await expect(this.emptyCartHeading).toBeVisible({ timeout: 20000 });

    const keywords = (this.verifiedProductName || '')
      .split(/[\s(]+/)
      .filter(word => word.length > 1)
      .slice(0, 2);

    if (keywords.length > 0) {
      await expect.poll(
        async () => {
          const bodyText = await this.page.locator('body').innerText();

          return keywords.some(word =>
            bodyText.toLowerCase().includes(word.toLowerCase())
          );
        },
        { timeout: 15000 }
      ).toBe(false);
    }

    const subtitleVisible = await this.emptyCartSubText
      .isVisible()
      .catch(() => false);

    console.log('Empty cart heading verified.');
    console.log('Removed product is no longer displayed.');

    console.log(
      subtitleVisible
        ? 'Empty cart subtitle verified.'
        : 'Live website does not display the expected subtitle.'
    );
  }
}

module.exports = CartPage;
