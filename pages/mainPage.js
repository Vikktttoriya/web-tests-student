import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButtonDesktop = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.guestFavoritesLink = page.locator('[data-marker="favorites-link-guest"]');
  }

  async openLogin() {
    await this.loginButtonDesktop.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  cardByTitle(title) {
    return AdvertisementCard.byTitle(this.page, title);
  }

  async openGuestFavorites() {
    await this.guestFavoritesLink.click();
    await this.page.waitForURL('**/favorites');
  }
}
