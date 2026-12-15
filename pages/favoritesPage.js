import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    const heading = page.locator('[data-marker="favorites-title"]');
    const main = page.getByRole('main').filter({ has: heading });
    this.heading = heading;
    this.emptyMessage = main.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = main.locator('[data-marker="favorites-search"]');
    this.cards = AdvertisementCard.list(main);
  }

  async open() {
    await super.open('/favorites');
  }

  cardById(id) {
    return AdvertisementCard.byId(this.page, this.cards, id);
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  async reload() {
    await this.page.reload();
  }
}
