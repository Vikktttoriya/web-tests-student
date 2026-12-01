import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButtonDesktop = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
  }

  async openLogin() {
    await this.loginButtonDesktop.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }
}
