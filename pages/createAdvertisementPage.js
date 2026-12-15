import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.title = this.form.locator('[data-marker="title-input"]');
    this.description = this.form.locator('[data-marker="description-input"]');
    this.price = this.form.locator('[data-marker="price-input"]');
    this.quantity = this.form.locator('[data-marker="quantity-input"]');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.photoPreview = this.form.locator('[data-marker="new-photo-preview-0"] img');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  error(field) {
    return this.form.locator(`[data-marker="${field}-error"]`);
  }

  async fill({ title, description, price, quantity, photoPath }) {
    await this.title.fill(title);
    await this.description.fill(description);
    await this.price.fill(String(price));
    await this.quantityToggle.click();
    await this.quantity.fill(String(quantity));
    await this.photoInput.setInputFiles(photoPath);
  }

  async submit() {
    await this.submitButton.click();
  }
}
