export class AdvertisementCard {
  constructor(root) {
    this.root = root;
    this.title = root.locator('[data-marker="ad-card-title"]');
    this.link = root.getByRole('link');
    this.heart = root.getByRole('button').and(root.locator('[data-marker="favorite-button"]'));
  }

  static list(container) {
    return container.locator('[data-marker="advertisement-card"]');
  }

  static byTitle(page, title) {
    return new AdvertisementCard(AdvertisementCard.list(page.getByRole('main')).filter({
      has: page.getByRole('heading', { name: title, exact: true }),
    }));
  }

  static byId(page, cards, id) {
    return new AdvertisementCard(cards.filter({
      has: page.locator(`a[href="/advertisements/${id}"]`),
    }));
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.heart.click();
  }
}
