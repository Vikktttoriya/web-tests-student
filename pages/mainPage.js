import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButtonDesktop = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.catalogTitles = AdvertisementCard.list(page.getByRole('main'))
      .getByRole('heading', { level: 3 });
    this.guestFavoritesLink = page.locator('[data-marker="favorites-link-guest"]');
  }

  async openLogin() {
    await this.loginButtonDesktop.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async search(query) {
    const catalogOrigin = new URL(this.page.url()).origin;
    const [response] = await Promise.all([
      this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return response.request().method() === 'GET'
          && url.origin === catalogOrigin
          && url.pathname === '/api/v1/advertisements'
          && url.searchParams.get('search') === query;
      }),
      this.searchInput.fill(query),
    ]);
    if (!response.ok()) {
      throw new Error(`Поиск в каталоге по запросу «${query}»: ожидался успешный ответ, получен HTTP ${response.status()}`);
    }
  }

  cardByTitle(title) {
    return AdvertisementCard.byTitle(this.page, title);
  }

  async openGuestFavorites() {
    await this.guestFavoritesLink.click();
    await this.page.waitForURL('**/favorites');
  }
}
