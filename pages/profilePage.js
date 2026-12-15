import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.getByText('Email:', { exact: true })
      .locator('..').locator('span').last();
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }
}
